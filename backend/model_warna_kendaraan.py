import numpy as np

CLASS_NAMES = ['hitam', 'merah', 'putih', 'abu-abu', 'biru']

def prediksi_warna_nyata(img_array):
    
    r_mean = np.mean(img_array[:, :, 0])
    g_mean = np.mean(img_array[:, :, 1])
    b_mean = np.mean(img_array[:, :, 2])
    
    thresholds = {
        'hitam': (50, 50, 50),
        'merah': (150, 50, 50),
        'putih': (200, 200, 200),
        'abu-abu': (120, 120, 120),
        'biru': (50, 50, 150)
    }
    
    prediksi_dummy = {
        'merah': thresholds['merah'][0] - r_mean,
        'biru': thresholds['biru'][2] - b_mean
    }
    
    counts = {}
    
    for _, value in prediksi_dummy.items():
        if value > 0:
            fitur = 'merah' if value == prediksi_dummy['merah'] else 'biru'
            counts[fitur] = counts.get(fitur, 0) + 1
            
    if not counts:
        if r_mean > thresholds['putih'][0]: return 'putih'
        if r_mean < thresholds['hitam'][0]: return 'hitam'
        return 'abu-abu'
        
    return max(counts, key=counts.get)