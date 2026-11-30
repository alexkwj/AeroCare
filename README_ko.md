# AeroCare 웹 음성 전사 데모

기존 `talk.py`의 Whisper 한국어 전사를 웹 브라우저에서 실행하는 독립형 예제입니다. 브라우저 녹음은 Streamlit `st.audio_input`을 사용하므로 PyAudio / SpeechRecognition은 필요하지 않습니다. 기존 `talk.py`는 수정하지 않아도 됩니다.

## Windows 첫 실행

1. Python 3.11(64비트)을 설치합니다.
2. FFmpeg를 설치합니다: `winget install --id Gyan.FFmpeg -e`
3. FFmpeg 설치 후 **VS Code 및 터미널을 다시 실행**하고 `ffmpeg -version`으로 확인합니다.
4. `install_windows.bat`을 한 번 실행합니다.
5. `run_windows.bat`을 실행합니다. 브라우저가 자동 열리지 않으면 `http://localhost:8501`로 접속합니다.

또는 PowerShell에서 가상환경을 이미 만들었다면:

```powershell
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

## 프로젝트에 적용

`app.py`, `requirements.txt`, `install_windows.bat`, `run_windows.bat` 파일을 기존 AeroCare 프로젝트의 루트(`talk.py` 옆)에 복사하면 됩니다. 기존 파일을 덮어쓸 필요는 없습니다. `requirements.txt`가 기존에 있다면 내용을 합쳐 사용하세요.

## 주의

- 앱을 실행하는 컴퓨터에서 Whisper 모델이 구동됩니다. 첫 실행 시 모델 다운로드가 필요합니다.
- 마이크 사용 권한을 브라우저에서 허용해야 합니다.
- 임시 음성 파일은 인식 후 삭제되지만 브라우저/프로세스 메모리에 일시적으로 남을 수 있습니다. 실제 환자 정보나 민감한 의료정보를 입력하지 마세요.
- `localhost:8501`은 해당 컴퓨터에서만 사용하는 로컬 웹 주소입니다. 외부 공개 웹사이트 배포는 별도 서버·HTTPS·접근제어·개인정보 보호 설계가 필요합니다.
- 의료 판단·진단 기능은 구현하지 않았습니다.
