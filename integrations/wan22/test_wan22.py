import subprocess
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock
import shutil
import tempfile
import wan22

class Bridge(unittest.TestCase):
    def cli(self, *args):
        import sys
        return subprocess.run([sys.executable, str(Path(wan22.__file__).resolve()), *args],
                              text=True,capture_output=True)

    def test_probe(self):
        import json
        result = self.cli("probe")
        self.assertEqual(result.returncode,0,result.stderr)
        self.assertIn("gpu",json.loads(result.stdout))

    def test_invalid_local_frames(self):
        result = self.cli("local","--frames","120","--repo",".","--checkpoint",".","--python","python",
                          "--prompt","test","--output","nothing.mp4")
        self.assertEqual(result.returncode,2)
        self.assertIn("4n+1",result.stderr)

    def test_cpu_blocked(self):
        with self.assertRaisesRegex(wan22.Blocked,"No 24 GB"):
            wan22.local_command(None, None, {"local_24gb_class_detected":False})

    def test_public_denied_before_client(self):
        client = Mock()
        with self.assertRaisesRegex(wan22.Blocked,"disabled"):
            wan22.public_demo(SimpleNamespace(allow_public_demo=False),None,client,Mock())
        client.assert_not_called()

    def test_stubbed_public_api(self):
        factory, handle, fetch = Mock(), str, Mock()
        url = wan22.URL+"/gradio_api/file=/tmp/test.mp4"
        factory.return_value.submit.return_value.result.return_value = ({"video":{"url":url}},42)
        a = SimpleNamespace(allow_public_demo=True,start=Path("start.png"),end=Path("end.png"),
                            seconds=2.1,prompt="test",seed=42)
        wan22.public_demo(a,Path("test.mp4"),factory,handle,fetch)
        factory.assert_called_once_with(wan22.URL,download_files=False,verbose=False)
        factory.return_value.submit.assert_called_once_with("start.png","end.png","test","",2.1,8,1.,1.,42,
                                                            False,api_name="/generate_video")
        fetch.assert_called_once_with(url,Path("test.mp4"))

    def test_reject_cross_origin(self):
        for url in ["https://other.invalid/file=take.mp4",wan22.URL+":443/file=take.mp4",
                    wan22.URL+"/file=take.html",wan22.URL+"/redirect?file=take.mp4"]:
            with self.assertRaises(wan22.Blocked):
                wan22.same_origin_mp4(url)

    @unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"ffmpeg required")
    def test_video_probe(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)/"fixture.mp4"
            subprocess.run(["ffmpeg","-loglevel","error","-f","lavfi","-i","color=black:s=32x32:r=5",
                            "-t","1","-c:v","libx264",str(p)],check=True)
            self.assertEqual(wan22.media(p)["nb_read_frames"],"5")

if __name__ == "__main__":
    unittest.main()
