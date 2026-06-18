import os
import io
from datetime import datetime
import numpy as np
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Smart Parking AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def deteksi_warna_dari_gambar(img_array):
    r_mean = float(np.mean(img_array[:, :, 0]))
    g_mean = float(np.mean(img_array[:, :, 1]))
    b_mean = float(np.mean(img_array[:, :, 2]))
    
    if b_mean > r_mean * 1.1 and b_mean > g_mean * 0.9:
        return "biru"
    elif b_mean > 90 and g_mean > 90 and b_mean > r_mean * 1.15:
        return "biru"
    elif r_mean > g_mean * 1.2 and r_mean > b_mean * 1.2:
        return "merah"
    elif r_mean > 170 and g_mean > 170 and b_mean > 170:
        return "putih"
    elif r_mean < 65 and g_mean < 65 and b_mean < 65:
        return "hitam"
    else:
        return "abu-abu"

@app.post("/api/scan")
async def scan_parking(
    file: UploadFile = File(...),
    tiket_warna: str = Form(...)
):
    tiket_warna_clean = tiket_warna.lower().strip()
    
    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        
        image_resized = image.resize((128, 128))
        img_array = np.array(image_resized)
        
        ai_detected_color = deteksi_warna_dari_gambar(img_array)
        
        is_match = (ai_detected_color == tiket_warna_clean)
        status_verifikasi = "MATCH (Palang Terbuka)" if is_match else "MISMATCH (Palang Terkunci)"
        
        return {
            "success": True,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "jenis_kendaraan": "Sedan",
            "warna_tiket": tiket_warna,
            "warna_terdeteksi": ai_detected_color,
            "status": status_verifikasi,
            "is_match": is_match
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Terjadi kesalahan pemrosesan gambar: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)