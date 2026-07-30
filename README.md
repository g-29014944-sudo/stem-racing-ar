# STEM Racing AR Lab

Prototaip Web AR untuk modul aerodinamik dan nisbah gear, bagi pelajar teknologi automotif umur 16–19 tahun.

## Jalankan

Hoskan folder ini melalui HTTPS (contohnya GitHub Pages, Netlify atau Vercel), kemudian buka `index.html` menggunakan Chrome di Android. Akses kamera dan WebXR tidak berfungsi sepenuhnya jika fail dibuka terus dari storan telefon atau melalui HTTP biasa.

## Kandungan MVP

- Model kereta lumba 3D `car.glb` yang dibekalkan oleh pengguna.
- Kad penanda KVTP `marker.jpg` dianalisis terus sebagai sasaran MindAR apabila mod AR dibuka, supaya kamera Chrome boleh mengesannya tanpa WebXR native.
- Tetapan sudut sayap belakang, nisbah gear akhir dan jisim.
- Pengiraan ringkas downforce, C_d, kelajuan maksimum, 0–100 km/j dan masa pusingan.
- Mod AR apabila peranti menyokong WebXR.
- Cabaran reka bentuk dengan skor.

Model pengiraan ialah untuk tujuan pembelajaran dan bukannya pengesahan prestasi kenderaan sebenar.
