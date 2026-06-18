import React, { useState, useEffect, useRef } from 'react';
import { Clock, Upload, CheckCircle, XCircle, Trash2, RefreshCw, Car, ShieldCheck, Layers, Palette } from 'lucide-react';

function App() {
  const [selectedColor, setSelectedColor] = useState('hitam');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [scanCounter, setScanCounter] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const fileInputRef = useRef(null);

  const colorOptions = ['hitam', 'merah', 'putih', 'abu-abu', 'biru'];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const showNotification = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  const handleDragOver = (e) => e.preventDefault();
  
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processSelectedFile(file);
    } else {
      showNotification('Mohon unggah file gambar yang valid!', 'error');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processSelectedFile(file);
  };

  const processSelectedFile = (file) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!imageFile) {
      showNotification('Silakan unggah foto kendaraan terlebih dahulu!', 'error');
      return;
    }

    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('tiket_warna', selectedColor);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/scan', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Gagal menghubungi server backend.');

      const data = await response.json();

      if (data.success) {
        setScanCounter(prev => prev + 1);
        setHistory(prev => [data, ...prev]);
        showNotification('Foto berhasil divalidasi oleh AI!', 'success');
      } else {
        showNotification('Gagal memproses deteksi AI.', 'error');
      }
    } catch (error) {
      console.error(error);
      showNotification(error.message || 'Terjadi kesalahan koneksi server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setSelectedColor('hitam');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showNotification('Formulir berhasil di-reset.', 'success');
  };

  const handleClearHistory = () => {
    setHistory([]);
    setScanCounter(0);
    showNotification('Seluruh data log telah dibersihkan.', 'success');
  };

  return (
    <div className="min-h-screen bg-[#D5D5D5] text-slate-800 font-sans antialiased">
      
      {toast.show && (
        <div className={`fixed top-6 right-6 z-50 flex items-center p-4 rounded-xl shadow-xl border backdrop-blur-md transition-all duration-300 ${
          toast.type === 'success' 
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5 mr-3 text-emerald-600" /> : <XCircle className="w-5 h-5 mr-3 text-rose-600" />}
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}

      <header className="bg-white border-b border-slate-300 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-[#9099A2] rounded-xl shadow-md">
              <Car className="w-6 h-6 text-white stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">Smart Parking Management</h1>
              <p className="text-xs text-[#9099A2] font-semibold tracking-wide flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Pos Validasi Karcis Berbasis Computer Vision AI
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 shadow-inner">
            <Clock className="w-4 h-4 text-[#9099A2]" />
            <div className="text-right">
              <div className="text-sm font-black font-mono tracking-wider text-slate-800">
                {currentTime.toLocaleTimeString('id-ID')}
              </div>
              <div className="text-[10px] text-[#9099A2] font-bold uppercase tracking-widest">
                {currentTime.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-300 rounded-2xl p-6 shadow-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[4px] bg-[#9099A2]"></div>
            
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-6 flex items-center">
              <Layers className="w-4 h-4 text-[#9099A2] mr-2.5" />
              Validasi Masuk Kendaraan
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="space-y-5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#9099A2]" /> Warna Tiket Fisik (Input Operator)
                  </label>
                  <select
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 font-bold focus:outline-none focus:border-[#9099A2] transition focus:ring-2 focus:ring-[#9099A2]/20 capitalize cursor-pointer text-sm shadow-sm"
                  >
                    {colorOptions.map((color) => (
                      <option key={color} value={color} className="bg-white">{color}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                    Pratinjau Capture Kamera
                  </span>
                  <div className="w-full h-52 bg-slate-100 rounded-xl border border-slate-300 overflow-hidden flex items-center justify-center relative group/preview shadow-inner">
                    {imagePreview ? (
                      <>
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover/preview:opacity-100 transition duration-200 flex items-center justify-center backdrop-blur-xs">
                          <button onClick={() => fileInputRef.current.click()} className="bg-white text-slate-800 px-4 py-2 rounded-xl text-xs font-bold shadow-md hover:bg-slate-50 transition">
                            Ganti Berkas Foto
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-6">
                        <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mx-auto mb-3 border border-slate-200 shadow-sm">
                          <Car className="w-6 h-6 text-[#9099A2]" />
                        </div>
                        <p className="text-xs text-slate-500 font-bold tracking-wide">Menunggu Berkas Gambar</p>
                        <p className="text-[10px] text-slate-400 mt-1">Gunakan dropzone atau browse berkas</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col">
                <span className="block text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                  Unggah Media Sensor
                </span>
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current.click()}
                  className="flex-1 border-2 border-dashed border-slate-300 hover:border-[#9099A2] bg-slate-50/50 rounded-xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition duration-200 group/zone shadow-sm"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 group-hover/zone:border-[#9099A2]/50 text-slate-400 group-hover/zone:text-[#9099A2] transition duration-200 mb-4 shadow-sm">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700 tracking-wide">Drop foto kendaraan disini</p>
                  <p className="text-[11px] text-slate-400 mt-1 px-4">Mendukung koneksi media capture kamera lokal</p>
                </div>
              </div>

            </div>

            <div className="mt-6 pt-6 border-t border-slate-200 flex flex-wrap gap-3 justify-end">
              <button
                onClick={handleReset}
                disabled={loading}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 rounded-xl font-bold text-xs uppercase tracking-wider transition flex items-center space-x-2 border border-slate-300 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              
              <button
                onClick={handleScan}
                disabled={loading}
                className="px-6 py-2.5 bg-[#9099A2] hover:bg-[#7e8790] text-white disabled:bg-slate-400 rounded-xl font-extrabold text-xs uppercase tracking-wider shadow-md transition flex items-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Memproses AI...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Scan & Verifikasi AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-slate-300 rounded-2xl p-6 shadow-md text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-[4px] bg-slate-400"></div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1">
              Kendaraan Di-scan Hari Ini
            </h3>
            <p className="text-[10px] text-slate-400 font-medium mb-4">Sesi Monitor Aktif (24 Jam)</p>
            <div className="text-6xl font-black font-mono text-slate-800 tracking-tighter drop-shadow-sm">
              {scanCounter}
            </div>
            <p className="text-[11px] text-[#9099A2] font-bold mt-4 bg-slate-50 border border-slate-200 py-2 rounded-xl mx-4 shadow-inner">
              Konfirmasi Akses Gate Otomatis
            </p>
          </div>
        </div>

      </main>

      <footer className="max-w-7xl mx-auto px-6 pb-12">
        <div className="bg-white border border-slate-300 rounded-2xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <h2 className="text-sm font-bold text-slate-700 flex items-center tracking-wide">
              <span className="w-1.5 h-3.5 bg-[#9099A2] rounded-full mr-2.5"></span>
              Live Record Aktivitas Gerbang
            </h2>
            {history.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="text-[10px] font-bold uppercase tracking-wider text-rose-600 hover:text-rose-700 flex items-center space-x-1.5 border border-rose-300 bg-rose-50 px-3 py-2 rounded-xl transition shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Log</span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            {history.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm font-medium tracking-wide">
                Belum ada pemindaian karcis kendaraan yang tercatat pada sesi ini.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-slate-200">
                    <th className="py-4 px-6">Timestamp Log</th>
                    <th className="py-4 px-6">Tipe Objek</th>
                    <th className="py-4 px-6">Warna Tiket</th>
                    <th className="py-4 px-6">Prediksi AI</th>
                    <th className="py-4 px-6 text-right">Aksi Konfirmasi Sistem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-semibold text-slate-700">
                  {history.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition duration-150">
                      <td className="py-4 px-6 font-mono text-slate-500">{item.timestamp}</td>
                      <td className="py-4 px-6 font-bold text-slate-900">{item.jenis_kendaraan}</td>
                      <td className="py-4 px-6 capitalize text-slate-600">{item.warna_tiket}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-800 capitalize border border-slate-300">
                          {item.warna_terdeteksi}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[11px] font-black tracking-wide border ${
                          item.is_match 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700' 
                            : 'bg-rose-50 border-rose-200 text-rose-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;