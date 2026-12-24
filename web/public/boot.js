// Isi statis di index.html hanya untuk halaman depan; di rute lain disembunyikan supaya tidak berkedip.
if (location.pathname !== '/') document.documentElement.classList.add('bukan-depan')
