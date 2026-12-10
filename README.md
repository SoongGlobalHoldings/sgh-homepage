# SoongGlobalHoldings · 숭늉그룹

숭늉그룹 공식 홈페이지 소스. 목표 주소: https://soong.pe.kr/

## 로컬 확인과 수정

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

http://127.0.0.1:8080/ 에서 확인한다. 별도 설치나 빌드는 필요 없다.
단일 HTML 미리보기는 `python make-preview.py --output preview.html`로 만든다.

- `docs/index.html`, `docs/styles.css`: 페이지 구조와 반응형 레이아웃.
- `docs/content.js`, `docs/app.js`: 문구·링크·콘텐츠와 UI 동작.
- `docs/assets/`: CI·브랜드 로고, 파비콘, 배경·사옥·대체 이미지·폰트.
- `docs/orbital/`: Three.js 기반 3D 모션과 조명, 벤더 라이선스와 HDRI 출처 포함.

## GitHub Pages 배포 및 업데이트

1. `SoongGlobalHoldings/sgh-homepage`의 `main`에 커밋한다. Settings → Pages → Deploy from a branch → `main` → `/docs`를 지정한다. `docs/.nojekyll`은 유지한다.
2. 먼저 Pages의 Custom domain에 `soong.pe.kr`을 등록한다. GitHub가 생성하는 `docs/CNAME`은 유지한다.
3. Cloudflare DNS에서 홈페이지용 레코드만 추가한다. 기존 이름 서버와 `tools.soong.pe.kr` 등 다른 레코드는 유지한다.

   | 종류 | 이름 | 대상 | 프록시 |
   | --- | --- | --- | --- |
   | A (각각 한 줄) | @ | 185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153 | DNS only |
   | CNAME | www | soongglobalholdings.github.io | DNS only |

4. Pages의 DNS 검사와 인증서 발급이 끝나면 Enforce HTTPS를 켠다. `https://soong.pe.kr/`은 정상 응답, HTTP와 www는 최종적으로 HTTPS 대표 주소로 연결되는지 확인한다.
5. 그다음부터는 `docs/` 변경분을 `main`에 올리면 자동 배포된다. Actions에서 Pages 배포 결과를 확인한다.

[GitHub Pages 공식 커스텀 도메인 문서](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
