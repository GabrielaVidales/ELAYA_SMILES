import os
import sys
import time

import pytest

import app as appmod
import elaya_chem as ec
import elaya_jobs as ej

FAKE = os.path.join(os.path.dirname(__file__), "fake_worker.py")


@pytest.fixture
def client(tmp_path, monkeypatch):
    os.environ["FAKE_MODE"] = "ok"
    mgr = ej.JobManager(base_dir=str(tmp_path), worker_cmd=lambda wd, m: [sys.executable, "-u", FAKE, wd])
    monkeypatch.setattr(appmod, "_jobs", mgr)
    # chemistry stand-ins (RDKit is not installed in the CI image)
    problem = {"bonds": [[0, 1]], "rotors": [], "chiral": [], "ez": [], "charge": 0}

    class FakeMol:
        def GetAtoms(self):
            class A:
                def __init__(s, sym): s.sym = sym
                def GetSymbol(s): return s.sym
            return [A("C"), A("H"), A("H"), A("H"), A("H")]
    monkeypatch.setattr(ec, "glomos_seed_pool",
                        lambda smi, n, seed: (FakeMol(), "5\nseed\nC 0 0 0\nH 1 0 0\nH 0 1 0\nH 0 0 1\nH -1 0 0\n",
                                              problem, {"n_seeds": 1}))
    monkeypatch.setattr(ec, "mol_report", lambda smi: {"formula": "CH4"})
    appmod.app.config["TESTING"] = True
    yield appmod.app.test_client()
    mgr.shutdown()


def test_health_reports_missing_libs(client):
    r = client.get("/api/health").get_json()
    assert r["status"] in ("ok", "degraded") and "libraries" in r and "glomos_ready" in r
    if not r["glomos_ready"]:
        assert r["missing_for_glomos"]


def test_static_allowlist(client):
    assert client.get("/").status_code == 200
    assert client.get("/app.js").status_code == 200
    for path in ("/app.py", "/elaya_jobs.py", "/requirements.txt", "/glomos/libutils.py", "/.git/config",
                 "/../app.py"):
        assert client.get(path).status_code == 404, path
    assert client.get("/api/nope").status_code == 404


def test_cors_and_preflight(client):
    r = client.options("/api/convert")
    assert r.status_code in (200, 204) and r.headers["Access-Control-Allow-Origin"]
    assert client.get("/api").headers["Access-Control-Allow-Origin"]


def test_input_validation(client):
    assert client.post("/api/analyze", json={}).status_code == 400
    assert client.post("/api/convert", json={"smiles": ""}).status_code == 400
    assert client.post("/api/convert", json={"smiles": "CC", "post_opt": "glomos"}).status_code == 400
    assert client.post("/api/export", json={"smiles": "CC", "format": "exe"}).status_code == 400
    assert client.post("/api/glomos/start", json={"smiles": "CC", "glomos_params": {"initpop": "x"}}).status_code == 400
    assert client.post("/api/glomos/start", data="not json", content_type="text/plain").status_code == 400


def test_glomos_roundtrip(client):
    r = client.post("/api/glomos/start", json={"smiles": "C", "glomos_params": {"preset": "fast"}})
    assert r.status_code == 200, r.get_data(as_text=True)
    js = r.get_json()
    assert js["model"] == "ANI1ccx" and js["job_id"]
    jid = js["job_id"]
    for _ in range(100):
        p = client.get("/api/glomos/poll/%s?cursor=0" % jid).get_json()
        if p["done"]:
            break
        time.sleep(0.05)
    assert p["status"] == "done"
    res = client.get("/api/glomos/result/%s" % jid).get_json()
    assert res["conformers"][0]["rotational_constants"]["B_MHz"] > 0       # post-processed by the API
    xyz = client.get("/api/glomos/result/%s?format=xyz" % jid)
    assert xyz.mimetype == "chemical/x-xyz" and xyz.get_data(as_text=True).startswith("2")
    assert client.post("/api/glomos/cancel/%s" % jid).status_code == 200


def test_unknown_job_is_404_not_500(client):
    assert client.get("/api/glomos/poll/doesnotexist").status_code == 404
    assert client.get("/api/glomos/result/doesnotexist").status_code == 404
    assert client.post("/api/glomos/cancel/doesnotexist").status_code == 404


def test_ani_domain_rejection(client, monkeypatch):
    class Br:
        def GetAtoms(self):
            class A:
                def GetSymbol(s): return "Br"
            return [A(), A()]
    monkeypatch.setattr(ec, "glomos_seed_pool", lambda *a: (Br(), "", {"charge": 0, "rotors": []}, {}))
    r = client.post("/api/glomos/start", json={"smiles": "BrBr"})
    assert r.status_code == 422 and r.get_json()["kind"] == "ani_domain"


def test_poll_failure_returns_json_error(client, monkeypatch):
    def broken(*a, **k):
        raise RuntimeError("kaput")
    monkeypatch.setattr(appmod.jobs(), "poll", broken)
    r = client.get("/api/glomos/poll/whatever")
    assert r.status_code == 500 and "kaput" in r.get_json()["error"]


def test_health_reports_ani_weights_and_memory(client):
    r = client.get("/api/health").get_json()
    assert "memory_limit_mb" in r
    if r["libraries"]["torchani"]:
        assert set(r["ani_weights"]) == {"ANI1x", "ANI1ccx", "ANI2x"}


def test_deep_selftest_runs_out_of_process(client, monkeypatch):
    """deep=1 must not import torch into the web process."""
    import subprocess
    calls = []

    class R:
        returncode, stderr = 0, ""
        stdout = '@@SELFTEST@@{"ok": true, "energy_kcal": -47931.4, "converged": true, "seconds": 1.0, "versions": {}}\n'

    monkeypatch.setattr(subprocess, "run", lambda cmd, **kw: calls.append(cmd) or R())
    monkeypatch.setattr(appmod, "_have", lambda m: True)
    r = client.get("/api/health?deep=1").get_json()
    if r.get("glomos_ready"):
        assert calls and r["ani_selftest"]["ok"] is True


def test_validate_many_smiles(client):
    pytest.importorskip("rdkit")
    r = client.post("/api/validate", json={"smiles": ["CCO", "C1CC", "", "c1ccccc1"]})
    res = r.get_json()["results"]
    assert [x["ok"] for x in res] == [True, False, False, True]
    assert res[0]["formula"] == "C2H6O" and res[1]["error"]
    assert client.post("/api/validate", json={"smiles": "CCO"}).status_code == 400


def test_glomos_start_reports_engine_and_size_limit(client):
    r = client.post("/api/glomos/start", json={"smiles": "CCO"})
    assert r.status_code == 200 and r.get_json()["engine"] == "standard"
    big = "C" * 60                                       # 182 atoms with H: above the GLOMOS limit
    r = client.post("/api/glomos/start", json={"smiles": big})
    assert r.status_code == 422 and r.get_json()["kind"] == "too_large"


def test_analyze_has_more_information_fields():
    pytest.importorskip("rdkit")
    d = ec.mol_report("CC(=O)Oc1ccccc1C(=O)O")
    assert d["inchikey"] == "BSYNRYMUTXBXSQ-UHFFFAOYSA-N" and d["double_bonds"] == 2 and d["possible_stereoisomers"] == 1
    assert {g["name"] for g in d["functional_groups"]} == {"Carboxylic acid", "Ester"}


def test_pubchem_lookup_is_validated_and_cached(client, monkeypatch):
    import io, json as _json, urllib.request
    import app as appmod
    appmod._PUBCHEM_CACHE.clear()
    calls = []

    def fake_urlopen(req, timeout=0):
        calls.append(req.full_url)
        body = {"PropertyTable": {"Properties": [{"CID": 2244, "Title": "Aspirin", "IUPACName": "2-acetyloxybenzoic acid"}]}}
        return io.BytesIO(_json.dumps(body).encode())
    monkeypatch.setattr(urllib.request, "urlopen", fake_urlopen)
    assert client.get("/api/pubchem/not-a-key").status_code == 400
    for _ in range(2):
        d = client.get("/api/pubchem/BSYNRYMUTXBXSQ-UHFFFAOYSA-N").get_json()
        assert d == {"found": True, "cid": 2244, "title": "Aspirin", "iupac": "2-acetyloxybenzoic acid"}
    assert len(calls) == 1


def test_name_lookup_is_validated_and_cached(client, monkeypatch):
    import io, json as _json, urllib.request
    import app as appmod
    appmod._NAME_CACHE.clear()
    calls = []

    def fake_urlopen(req, timeout=0):
        calls.append(req.full_url)
        body = {"PropertyTable": {"Properties": [{"CID": 2519, "Title": "Caffeine",
                                                  "IsomericSMILES": "CN1C=NC2=C1C(=O)N(C(=O)N2C)C"}]}}
        return io.BytesIO(_json.dumps(body).encode())
    monkeypatch.setattr(urllib.request, "urlopen", fake_urlopen)
    assert client.get("/api/name?q=").status_code == 400
    assert client.get("/api/name?q=%3Cscript%3E").status_code == 400
    for q in ("caffeine", "Caffeine "):
        d = client.get("/api/name?q=" + q).get_json()
        assert d == {"found": True, "cid": 2519, "title": "Caffeine", "smiles": "CN1C=NC2=C1C(=O)N(C(=O)N2C)C"}
    assert len(calls) == 1 and "/compound/name/caffeine/" in calls[0]


def test_example_chips_are_the_named_molecules():
    """Each example chip's SMILES must be the molecule its label names (InChIKey from PubChem)."""
    pytest.importorskip("rdkit")
    import re
    from rdkit import Chem
    known = {"Aspirin": "BSYNRYMUTXBXSQ-UHFFFAOYSA-N", "Dopamine": "VYFYYTLLBUKUHU-UHFFFAOYSA-N",
             "Glucose": "WQZGKKKJIJFFOK-VFUOTHLCSA-N", "Fluoxetine": "RTHCYVBBDHJXIQ-UHFFFAOYSA-N",
             "Oxytocin": "XNOPRXBHLZRZKH-DSZYJQQASA-N", "Penicillin G": "JGSARLDLIJGVTE-MBNYWOFBSA-N"}
    html = open(os.path.join(os.path.dirname(__file__), "..", "index.html"), encoding="utf-8").read()
    chips = re.findall(r'class="example-chip"[^>]*data-smiles="([^"]+)">([\w ]+)<', html)
    assert {n for _, n in chips} == set(known)
    for smi, name in chips:
        assert Chem.MolToInchiKey(Chem.MolFromSmiles(smi)) == known[name], name
