import unittest, json
from unittest.mock import patch, MagicMock
from fastapi import HTTPException
from local_guidance import analyze, lock
class GuidanceTests(unittest.TestCase):
 def test_response(self):
  data={'summary':'증상 확인 요청','actions':['측정 여부 확인'],'questions':['실제 측정값인가요?'],'uncertainties':['측정 미확인']}
  response=MagicMock();response.read.return_value=json.dumps({'message':{'content':json.dumps(data)}}).encode()
  opener=MagicMock();opener.open.return_value.__enter__.return_value=response
  with patch('urllib.request.build_opener',return_value=opener):self.assertEqual(analyze('심박수가 150인지 확인'),data)
  self.assertFalse(lock.locked())
 def test_bad_response(self):
  with patch('urllib.request.build_opener',side_effect=ValueError('bad')):
   with self.assertRaises(HTTPException):analyze('문진')
  self.assertFalse(lock.locked())
 def test_empty(self):
  with self.assertRaises(HTTPException):analyze(' ')
if __name__=='__main__':unittest.main()
