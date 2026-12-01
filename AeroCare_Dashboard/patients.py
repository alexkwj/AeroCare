"""Synthetic patients and persistent, patient-scoped interview records."""
import os
import sqlite3
from pathlib import Path
from datetime import datetime, timezone
from contextlib import contextmanager
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

DB_PATH = Path(os.environ.get('AEROCARE_DB_PATH', str(Path(__file__).parent / 'data' / 'aerocare.sqlite3')))
SEEDS = [
 ('P001','박민수',71,'남','45D','한국어','고혈압, 고지혈증','페니실린','가상 혈압약','가슴 답답함과 숨참'),
 ('P002','김하나',34,'여','12A','한국어','없음','없음','없음','어지러움과 식은땀'),
 ('P003','이도현',42,'남','21F','한국어','알레르기 병력','견과류','없음','음식 섭취 후 가려움'),
 ('P004','정서윤',28,'여','33C','한국어','없음','없음','없음','메스꺼움과 구토'),
 ('P005','최지훈',25,'남','18B','한국어','없음','없음','없음','현재 호소 증상 없음'),
]
@contextmanager
def connect():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(DB_PATH, timeout=10)
    con.row_factory = sqlite3.Row
    con.execute('PRAGMA foreign_keys=ON')
    try:
        yield con
        con.commit()
    finally:
        con.close()

def initialize():
    with connect() as con:
        con.execute('CREATE TABLE IF NOT EXISTS patients (id TEXT PRIMARY KEY, name TEXT, age INTEGER, sex TEXT, seat TEXT, language TEXT, history TEXT, allergies TEXT, medications TEXT, scenario TEXT)')
        con.execute('CREATE TABLE IF NOT EXISTS interviews (id INTEGER PRIMARY KEY, patient_id TEXT NOT NULL REFERENCES patients(id), text TEXT NOT NULL, language TEXT NOT NULL, created_at TEXT NOT NULL)')
        columns = {r['name'] for r in con.execute('PRAGMA table_info(interviews)')}
        for name in ('original_text', 'guidance', 'request_id'):
            if name not in columns: con.execute(f'ALTER TABLE interviews ADD COLUMN {name} TEXT')
        con.execute('CREATE UNIQUE INDEX IF NOT EXISTS interview_request ON interviews(patient_id,request_id)')
        con.executemany('INSERT OR IGNORE INTO patients VALUES (?,?,?,?,?,?,?,?,?,?)', SEEDS)

router = APIRouter(prefix='/api/patients')
class Interview(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    language: str = Field(default='ko', max_length=20)
    @field_validator('text')
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError('문진 내용을 입력하세요.')
        return value.strip()

def require_patient(con, patient_id):
    row = con.execute('SELECT * FROM patients WHERE id=?', (patient_id,)).fetchone()
    if row is None:
        raise HTTPException(404, '환자를 찾을 수 없습니다.')
    return dict(row)

@router.get('')
def list_patients():
    with connect() as con:
        return [dict(row) for row in con.execute('SELECT * FROM patients ORDER BY id')]

@router.get('/{patient_id}')
def get_patient(patient_id: str):
    with connect() as con:
        return require_patient(con, patient_id)

@router.get('/{patient_id}/records')
def records(patient_id: str):
    with connect() as con:
        require_patient(con, patient_id)
        return [dict(row) for row in con.execute('SELECT * FROM interviews WHERE patient_id=? ORDER BY id DESC', (patient_id,))]

@router.post('/{patient_id}/records', status_code=201)
def save_record(patient_id: str, body: Interview):
    with connect() as con:
        require_patient(con, patient_id)
        now = datetime.now(timezone.utc).isoformat()
        cursor = con.execute('INSERT INTO interviews(patient_id,text,language,created_at) VALUES (?,?,?,?)', (patient_id, body.text, body.language, now))
        return dict(con.execute('SELECT * FROM interviews WHERE id=?', (cursor.lastrowid,)).fetchone())
