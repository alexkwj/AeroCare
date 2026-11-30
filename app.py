"""AeroCare local browser UI for speech-to-text. No diagnosis is performed."""
import os
import shutil
import tempfile
from pathlib import Path

import streamlit as st

st.set_page_config(page_title="AeroCare | 음성 문진", page_icon="🎙️", layout="centered")

st.markdown("""<style>
.block-container {max-width: 850px; padding-top: 2.8rem;}
.hero {border:1px solid rgba(128,128,128,.25); border-radius:16px; padding:24px 26px; margin-bottom:20px;}
.hero h1 {font-size:2.1rem; margin:0 0 6px 0;}
.hero p {margin:0;opacity:.8;}
</style>""", unsafe_allow_html=True)
st.markdown('<div class="hero"><h1>🎙️ AeroCare</h1><p>기내 응급상황 초기 대응을 위한 음성 기록 · 한국어 자동 전사 데모</p></div>', unsafe_allow_html=True)
st.warning("연구·시연용 음성 전사 도구입니다. 의료 진단이나 응급처치 지침을 제공하지 않으며, 실제 응급상황에서는 의료 전문가 및 해당 항공편의 응급 절차를 우선하세요.")

with st.sidebar:
    st.header("인식 설정")
    model_size = st.selectbox("Whisper 모델", ["base", "tiny", "small"], index=0, help="모델이 클수록 일반적으로 느리지만 정확도가 개선될 수 있습니다.")
    st.caption("첫 실행 시 모델 파일 다운로드가 필요합니다. 이후 캐시된 모델은 오프라인 사용 가능합니다.")
    st.markdown("**개인정보 안내**")
    st.caption("음성 파일은 이 앱의 전사 과정에서 임시로 처리되고 삭제됩니다. 브라우저 세션과 서버 처리 중에는 일시적으로 메모리에 남을 수 있습니다. 실제 환자 개인정보로 테스트하지 마세요.")

st.subheader("1. 음성 입력")
mode = st.radio("입력 방법", ["마이크로 녹음", "음성 파일 업로드"], horizontal=True)
if mode == "마이크로 녹음":
    audio = st.audio_input("마이크 버튼을 눌러 녹음한 뒤 중지하세요", sample_rate=16000)
    suffix = ".wav"
else:
    audio = st.file_uploader("음성 파일 선택 (WAV, MP3, M4A)", type=["wav", "mp3", "m4a"])
    suffix = Path(audio.name).suffix.lower() if audio else ".wav"

if audio is not None:
    st.audio(audio)

@st.cache_resource(show_spinner="Whisper 모델 준비 중...")
def load_whisper(name: str):
    import whisper
    return whisper.load_model(name)

st.subheader("2. 음성 인식")
if st.button("음성을 텍스트로 변환", type="primary", use_container_width=True, disabled=audio is None):
    if shutil.which("ffmpeg") is None:
        st.error("FFmpeg를 찾을 수 없습니다. Windows에 FFmpeg를 설치한 뒤 터미널에서 'ffmpeg -version'이 실행되는지 확인하세요.")
    else:
        path = None
        try:
            data = audio.getvalue()
            if not data:
                st.error("오디오 데이터가 비어 있습니다. 다시 녹음하거나 파일을 선택하세요.")
            elif len(data) > 30 * 1024 * 1024:
                st.error("파일이 너무 큽니다. 30MB 이하의 파일을 사용하세요.")
            else:
                with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp:
                    path = temp.name
                    temp.write(data)
                with st.spinner("Whisper가 한국어 음성을 분석하고 있습니다..."):
                    model = load_whisper(model_size)
                    result = model.transcribe(path, language="ko", fp16=False)
                text = result.get("text", "").strip()
                st.session_state["transcript"] = text
                if text:
                    st.success("음성 인식이 완료됐습니다.")
                else:
                    st.info("인식된 문장이 없습니다. 녹음 상태와 마이크를 확인하세요.")
        except Exception as exc:
            st.error(f"변환 중 오류가 발생했습니다: {exc}")
        finally:
            if path is not None:
                try:
                    os.remove(path)
                except OSError:
                    pass

if "transcript" in st.session_state:
    st.subheader("3. 인식 결과")
    st.text_area("한국어 전사 내용 (음성 인식 오류가 있을 수 있으니 검토하세요)", value=st.session_state["transcript"], height=170)
    st.download_button("결과를 TXT로 저장", data=st.session_state["transcript"].encode("utf-8"), file_name="aerocare_transcript.txt", mime="text/plain")

st.caption("Whisper 모델은 이 컴퓨터에서 실행됩니다. 현재 앱은 로컬 실행용이며, 외부 인터넷에 자동 공개되지 않습니다.")
