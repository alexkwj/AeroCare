import os
import sys
import tempfile
import unittest
from pathlib import Path

scratch = tempfile.TemporaryDirectory()
os.environ['AEROCARE_DB_PATH'] = str(Path(scratch.name) / 'test.sqlite3')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient
from server import app
from patients import initialize

class PatientTests(unittest.TestCase):
    def test_patient_records_and_persistence(self):
        with TestClient(app) as c:
            self.assertEqual(len(c.get('/api/patients').json()), 5)
            text = '가슴이 답답합니다. <script>test</script>'
            r=c.post('/api/patients/P001/records',json={'text':text})
            self.assertEqual(r.status_code,201)
            self.assertEqual(c.get('/api/patients/P002/records').json(),[])
            initialize()  # startup must not overwrite user records or duplicate patients
            self.assertEqual(c.get('/api/patients/P001/records').json()[0]['text'],text)
            self.assertEqual(len(c.get('/api/patients').json()),5)
            self.assertEqual(c.post('/api/patients/missing/records',json={'text':'x'}).status_code,404)
            for text in ['   ', 'x'*20001]:
                self.assertEqual(c.post('/api/patients/P001/records',json={'text':text}).status_code,422)
            self.assertEqual(c.get('/api/patients/missing').status_code,404)
            self.assertEqual(c.get('/api/patients/missing/records').status_code,404)

if __name__=='__main__': unittest.main()
