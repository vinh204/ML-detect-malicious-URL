# ML Detect Malicious URL

Du an su dung Machine Learning de phan loai URL thanh 4 nhom:

- `BENIGN`
- `DEFACEMENT`
- `PHISHING`
- `MALWARE`

He thong gom 3 thanh phan chinh:

- Web app Flask de nhap URL va nhan du doan.
- Cac script xu ly du lieu, huan luyen va danh gia model.
- Extension Chrome ket noi toi API Flask de quet URL theo thoi gian thuc.

## Cau truc thu muc

```text
.
|-- App/
|   |-- app.py
|   |-- data_preprocessing.py
|   |-- random_forest_model.py
|   |-- xgboost_model.py
|   |-- lgbm_model.py
|   |-- model_evaluation.py
|   |-- templates/
|   `-- static/
|-- Extension/
|-- addNewData/
|-- images/
|-- MaliciousURL.csv
`-- visualization_data.ipynb
```

## Mo ta nhanh cac thanh phan

### 1. Web app Flask

File chay chinh la `App/app.py`.

Chuc nang:

- Giao dien web de nguoi dung nhap URL can kiem tra.
- API `POST /api/predict` de nhan URL va tra ve ket qua du doan.
- Su dung model Random Forest da duoc train khi import module.

### 2. Tien xu ly va trich xuat dac trung

File `App/data_preprocessing.py` doc du lieu tu `MaliciousURL.csv` va tao cac dac trung nhu:

- Do dai URL
- URL rut gon
- Tu khoa dang ngo
- So luong dau `%`, `?`, `=`
- So chu so, chu cai
- TLD dang ngo
- Su dung dia chi IP
- Dac trung primary domain
- Dac trung path, subdirectory, query string, anchor

Sau do du lieu duoc tach thanh tap train/test de phuc vu huan luyen model.

### 3. Cac model

Repo hien tai co 3 model:

- Random Forest: `App/random_forest_model.py`
- XGBoost: `App/xgboost_model.py`
- LightGBM: `App/lgbm_model.py`

Trong web app, model dang duoc dung de suy luan la `RandomForestClassifier`.

### 4. Danh gia model

File `App/model_evaluation.py` in ra:

- `classification_report`
- `accuracy_score`

cho ca 3 model: Random Forest, XGBoost va LightGBM.

### 5. Chrome Extension

Thu muc `Extension/` chua extension de:

- Quet URL tab hien tai
- Goi API Flask tai `http://127.0.0.1:3000/api/predict`
- Canh bao va chan trang neu URL bi du doan la doc hai

Luu y: extension chi hoat dong dung khi Flask server dang chay o cong `3000`.

## Yeu cau moi truong

- Python 3.10 tro len
- `pip`
- Google Chrome hoac Chromium (neu muon dung extension)

## Cai dat

Tao moi truong ao va cai thu vien:

```bash
python -m venv .venv
```

Windows PowerShell:

```bash
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

macOS/Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
```

## Cach chay web app

Tu thu muc goc cua du an:

```bash
cd App
python app.py
```

Server mac dinh:

```text
http://127.0.0.1:3000
```

Sau do mo trinh duyet va truy cap dia chi tren de nhap URL can kiem tra.

## Su dung API

Endpoint:

```text
POST /api/predict
```

Body JSON:

```json
{
  "url": "https://example.com/login"
}
```

Vi du bang `curl`:

```bash
curl -X POST http://127.0.0.1:3000/api/predict \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"https://example.com/login\"}"
```

Phan hoi mau:

```json
{
  "prediction": "PHISHING"
}
```

## Chay danh gia model

```bash
cd App
python model_evaluation.py
```

Lenh nay se train cac model can thiet va in ket qua danh gia tren tap test.

## Them du lieu moi

Script `addNewData/add_new_data.py` cho phep nhap URL moi tu ban phim:

```bash
python addNewData/add_new_data.py
```

Script se tao file du lieu moi sau khi ghep them cac mau vua nhap.

## Cai extension Chrome

1. Chay Flask app truoc.
2. Mo `chrome://extensions/`.
3. Bat `Developer mode`.
4. Chon `Load unpacked`.
5. Tro toi thu muc `Extension/`.

Sau khi cai, extension se gui URL toi Flask API de phan loai va canh bao neu phat hien nguy co.

## Ghi chu

- Dataset chinh cua du an la `MaliciousURL.csv`.
- Trong ma nguon, du lieu va model duoc nap/train ngay khi import module, vi vay lan chay dau co the ton them thoi gian.
- File `data_preprocessing.py` hien co import `googlesearch` du chua dung truc tiep trong luong du doan; thu vien nay van duoc giu trong `requirements.txt` de tranh loi import.

## Huong phat trien de xuat

- Tach buoc train model ra khoi luong suy luan va luu model bang `joblib`.
- Them file notebook hoac script so sanh hieu nang giua cac model.
- Viet them test cho API `/api/predict`.
- Chuan hoa encoding tieng Viet trong giao dien extension.
