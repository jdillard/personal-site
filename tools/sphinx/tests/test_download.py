import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import download  # noqa: E402


def test_release_dates():
    def up(version, day):
        return {"version": version, "upload_time": datetime(2024, 1, day, 12, tzinfo=timezone.utc)}
    # one entry per version at its first file's day, oldest first
    uploads = [up("1.1", 9), up("1.0", 5), up("1.0", 3), up("1.1", 8)]
    assert download.release_dates(uploads) == [["2024-01-03", "1.0"], ["2024-01-08", "1.1"]]


def test_sphinx_deps():
    def pkg(name, version, requires=()):
        return {"metadata": {"name": name, "version": version, "requires_dist": list(requires)}}
    report = {"environment": {"python_version": "3.12", "sys_platform": "linux"}, "install": [
        pkg("Sphinx", "9.1", ["Jinja2>=3", "colorama>=0.4; sys_platform == 'win32'", "pytest; extra == 'test'"]),
        pkg("Jinja2", "3.1", ["MarkupSafe>=2.0", 'Babel>=2.7 ; extra == "i18n"']),
        pkg("MarkupSafe", "3.0"),
    ]}
    deps = download.sphinx_deps(report)
    assert (deps["python"], deps["platform"]) == ("3.12", "linux")
    sphinx = next(p for p in deps["packages"] if p["slug"] == "sphinx")
    # extras are left out; a platform-only requirement pip didn't install is kept as skipped
    assert sphinx["requires"] == ["jinja2"] and sphinx["skipped"] == ["colorama"]
    assert next(p for p in deps["packages"] if p["slug"] == "jinja2")["requires"] == ["markupsafe"]
