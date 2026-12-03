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
