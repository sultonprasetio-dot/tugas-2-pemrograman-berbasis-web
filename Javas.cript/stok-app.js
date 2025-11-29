// js/stok-app.js
// Logika Vue.js untuk halaman Stok Bahan Ajar

// Inisialisasi dataBahanAjar dari dataBahanAjar.js
// Diasumsikan file dataBahanAjar.js sudah dimuat sebelum file ini
const initialData = dataBahanAjar;

new Vue({
    el: '#stok-app',
    data: {
        // Data utama dari dummy file
        dataStok: initialData.stok,
        upbjjList: initialData.upbjjList,
        kategoriList: initialData.kategoriList,

        // Status filter
        filters: {
            upbjj: '', // Filter UPBJJ
            kategori: '', // Filter Kategori (Dependent)
            reorder: false // Filter Re-order (Qty < Safety atau Qty = 0)
        },

        // Status sort
        sort: {
            key: 'judul', // Kolom default: judul
            asc: true // Arah default: ascending
        },

        // Status form tambah data
        showAddForm: false,
        formStokBaru: {
            kode: '',
            judul: '',
            kategori: '',
            upbjj: '',
            lokasiRak: '',
            harga: 0,
            qty: 0,
            safety: 0,
            catatanHTML: ''
        },
        pesanValidasi: '',

        // Status edit
        editData: {
            kode: null, // Kode MK dari item yang sedang di-edit
            upbjj: null, // UPBJJ dari item yang sedang di-edit
            // Tempat menyimpan sementara data yang di-edit
            tempData: null 
        },

        // Status Modal (Pengganti Alert)
        showModal: false,
        modalTitle: '',
        modalMessage: ''
    },
    computed: {
        // Computed property untuk memfilter data (tidak perlu recompute filter jika sort diubah)
        filteredStok() {
            // 1. Ambil data awal
            let filtered = this.dataStok;

            // 2. Filter berdasarkan UPBJJ
            if (this.filters.upbjj) {
                filtered = filtered.filter(item => item.upbjj === this.filters.upbjj);
            }

            // 3. Filter berdasarkan Kategori (Dependent Filter: hanya aktif jika UPBJJ dipilih)
            if (this.filters.upbjj && this.filters.kategori) {
                filtered = filtered.filter(item => item.kategori === this.filters.kategori);
            }
            
            // 4. Filter Re-order (qty < safety atau qty = 0)
            if (this.filters.reorder) {
                filtered = filtered.filter(item => item.qty < item.safety || item.qty === 0);
            }

            return filtered;
        },

        // Computed property untuk mengurutkan data (tidak perlu recompute filter jika sort diubah)
        sortedStok() {
            // Salin hasil filter untuk diurutkan
            let sorted = [...this.filteredStok];
            const key = this.sort.key;
            const asc = this.sort.asc;

            // Logika Sorting
            sorted.sort((a, b) => {
                let valA = a[key];
                let valB = b[key];
                
                // Case-insensitive comparison untuk string (judul)
                if (typeof valA === 'string') {
                    valA = valA.toLowerCase();
                    valB = valB.toLowerCase();
                }

                if (valA < valB) {
                    return asc ? -1 : 1;
                }
                if (valA > valB) {
                    return asc ? 1 : -1;
                }
                return 0; // Tidak ada perubahan urutan
            });

            return sorted;
        }
    },
    watch: {
        // Watcher untuk Dependent Options: Jika UPBJJ diubah, reset filter Kategori
        'filters.upbjj'(newVal) {
            if (!newVal) {
                this.filters.kategori = '';
            }
        }
    },
    methods: {
        // Helper untuk menentukan kelas CSS status
        getStatusClass(qty, safety) {
            if (qty === 0) {
                return 'status-kosong';
            } else if (qty < safety) {
                return 'status-menipis';
            } else {
                return 'status-aman';
            }
        },

        // Helper untuk mendapatkan teks status
        getStatusText(qty, safety) {
            if (qty === 0) {
                return 'Kosong';
            } else if (qty < safety) {
                return 'Menipis';
            } else {
                return 'Aman';
            }
        },

        // Helper untuk mendapatkan ikon status
        getStatusIcon(qty, safety) {
            if (qty === 0) {
                return '<i class="fas fa-exclamation-triangle"></i>'; // Bahaya: Merah
            } else if (qty < safety) {
                return '<i class="fas fa-exclamation-circle"></i>'; // Warning: Oranye
            } else {
                return '<i class="fas fa-check-circle"></i>'; // Aman: Hijau
            }
        },

        // Reset semua filter
        resetFilters() {
            this.filters.upbjj = '';
            this.filters.kategori = '';
            this.filters.reorder = false;
            this.sort.key = 'judul';
            this.sort.asc = true;
        },
        
        // Mulai mode edit
        startEdit(item) {
            // Set item yang sedang di-edit
            this.editData.kode = item.kode;
            this.editData.upbjj = item.upbjj;
            // Simpan salinan data asli (shallow copy) untuk pembatalan
            this.editData.tempData = Object.assign({}, item); 
        },

        // Simpan hasil edit
        saveEdit() {
            // 1. Cari indeks data yang di-edit
            const index = this.dataStok.findIndex(item => 
                item.kode === this.editData.kode && item.upbjj === this.editData.upbjj
            );

            if (index !== -1) {
                // 2. Lakukan validasi sederhana
                if (this.editData.tempData.qty < 0 || this.editData.tempData.safety < 0 || this.editData.tempData.harga < 0) {
                     this.showModal = true;
                     this.modalTitle = 'Error Validasi';
                     this.modalMessage = 'Qty, Safety, dan Harga harus berupa angka positif atau nol.';
                     return;
                }

                // 3. Update data di array utama
                Object.assign(this.dataStok[index], this.editData.tempData);

                // 4. Reset status edit
                this.cancelEdit(); 
            }
        },

        // Batal mode edit
        cancelEdit() {
            this.editData.kode = null;
            this.editData.upbjj = null;
            this.editData.tempData = null;
        },

        // Tambah data stok baru
        tambahStokBaru() {
            this.pesanValidasi = '';

            // Validasi Sederhana
            if (!this.formStokBaru.kode || !this.formStokBaru.judul || !this.formStokBaru.upbjj || !this.formStokBaru.kategori) {
                this.pesanValidasi = 'Kode, Judul, UPBJJ, dan Kategori harus diisi.';
                return;
            }
            if (this.formStokBaru.qty < 0 || this.formStokBaru.safety < 0 || this.formStokBaru.harga < 0) {
                this.pesanValidasi = 'Qty, Safety, dan Harga harus berupa angka positif atau nol.';
                return;
            }
            
            // Cek duplikasi (Kode MK dan UPBJJ harus unik)
            const exists = this.dataStok.some(item => 
                item.kode === this.formStokBaru.kode && item.upbjj === this.formStokBaru.upbjj
            );
            if (exists) {
                this.pesanValidasi = `Data stok untuk Kode: ${this.formStokBaru.kode} di UPBJJ: ${this.formStokBaru.upbjj} sudah ada.`;
                return;
            }

            // Tambahkan data baru
            const newItem = Object.assign({}, this.formStokBaru);
            this.dataStok.push(newItem);

            // Tampilkan pesan sukses
            this.showModal = true;
            this.modalTitle = 'Stok Berhasil Ditambahkan';
            this.modalMessage = `Bahan Ajar "${newItem.judul}" (${newItem.kode}) berhasil ditambahkan ke UPBJJ ${newItem.upbjj}.`;

            // Reset form dan sembunyikan
            this.formStokBaru = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
            this.showAddForm = false;
        }
    }
});