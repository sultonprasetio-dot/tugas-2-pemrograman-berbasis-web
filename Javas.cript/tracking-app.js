// js/tracking-app.js
// Logika Vue.js untuk halaman Tracking Delivery Order

// Inisialisasi dataBahanAjar dari dataBahanAjar.js
const initialData = dataBahanAjar;

new Vue({
    el: '#tracking-app',
    data: {
        // Data utama dari dummy file
        dataTracking: initialData.tracking, // Objek DO
        paketList: initialData.paket, // Array paket
        pengirimanList: initialData.pengirimanList, // Array ekspedisi

        // Status form tambah DO
        showAddForm: false,
        formDOBaru: {
            nim: '',
            nama: '',
            ekspedisi: '',
            kodePaket: '',
            tanggalKirim: new Date().toISOString().substring(0, 10), // Set default tanggal hari ini
        },
        pesanValidasi: '',

        // Status Modal (Pengganti Alert)
        showModal: false,
        modalTitle: '',
        modalMessage: ''
    },
    computed: {
        // Mendapatkan Nomor DO berikutnya secara otomatis
        nextDONumber() {
            const currentYear = new Date().getFullYear();
            const doNumbers = Object.keys(this.dataTracking)
                .filter(key => key.startsWith(`DO${currentYear}-`))
                .map(key => parseInt(key.split('-')[1])) // Ambil sequence number
                .filter(n => !isNaN(n)); // Hanya ambil angka

            // Cari sequence number terbesar
            const lastSequence = doNumbers.length > 0 ? Math.max(...doNumbers) : 0;
            const nextSequence = lastSequence + 1;
            
            // Format 3 digit sequence number (e.g., 1 -> 001)
            const paddedSequence = String(nextSequence).padStart(3, '0');
            
            return `DO${currentYear}-${paddedSequence}`;
        },

        // Cari detail paket yang dipilih di form
        selectedPaket() {
            return this.paketList.find(p => p.kode === this.formDOBaru.kodePaket);
        },

        // Mengurutkan DO berdasarkan Nomor DO (Desc)
        sortedTracking() {
            const keys = Object.keys(this.dataTracking).sort().reverse();
            const sorted = {};
            for (const key of keys) {
                sorted[key] = this.dataTracking[key];
            }
            return sorted;
        }
    },
    methods: {
        // Format angka ke mata uang IDR
        formatCurrency(value) {
            return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
        },

        // Format tanggal yyyy-mm-dd ke dd MMMM yyyy
        formatDate(dateString) {
            if (!dateString) return '';
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateString).toLocaleDateString('id-ID', options);
        },

        // Helper untuk status DO
        getStatusTrackingClass(status) {
            switch (status) {
                case 'Diterima':
                    return 'bg-green-200 text-green-800';
                case 'Dalam Perjalanan':
                    return 'bg-yellow-200 text-yellow-800';
                case 'Diproses':
                case 'Menunggu Konfirmasi':
                    return 'bg-blue-200 text-blue-800';
                default:
                    return 'bg-gray-200 text-gray-800';
            }
        },

        getStatusTrackingIcon(status) {
            switch (status) {
                case 'Diterima':
                    return 'fas fa-check-circle';
                case 'Dalam Perjalanan':
                    return 'fas fa-truck-fast';
                case 'Diproses':
                    return 'fas fa-box-open';
                default:
                    return 'fas fa-info-circle';
            }
        },

        // Tambah Delivery Order Baru
        tambahDOBaru() {
            this.pesanValidasi = '';

            // Validasi Sederhana
            if (!this.formDOBaru.nim || !this.formDOBaru.nama || !this.formDOBaru.ekspedisi || !this.formDOBaru.kodePaket || !this.formDOBaru.tanggalKirim) {
                this.pesanValidasi = 'Semua field (NIM, Nama, Ekspedisi, Paket, Tgl Kirim) harus diisi.';
                return;
            }
            
            const paket = this.selectedPaket;
            if (!paket) {
                this.pesanValidasi = 'Paket Bahan Ajar tidak valid.';
                return;
            }
            
            const newDONumber = this.nextDONumber;
            const ekspedisiDetail = this.pengirimanList.find(e => e.kode === this.formDOBaru.ekspedisi);

            // Buat objek DO baru
            const newDO = {
                nim: this.formDOBaru.nim,
                nama: this.formDOBaru.nama,
                ekspedisi: ekspedisiDetail ? ekspedisiDetail.kode : this.formDOBaru.ekspedisi,
                tanggalKirim: this.formDOBaru.tanggalKirim,
                kodePaket: paket.kode,
                totalHarga: paket.harga,
                status: 'Diproses', // Status awal
                perjalanan: [
                    { waktu: new Date().toISOString().replace('T', ' ').substring(0, 19), keterangan: `Delivery Order dibuat dengan nomor ${newDONumber}` }
                ]
            };

            // Tambahkan ke dataTracking (menggunakan Vue.set agar reaktif)
            Vue.set(this.dataTracking, newDONumber, newDO);

            // Tampilkan pesan sukses
            this.showModal = true;
            this.modalTitle = 'Delivery Order Berhasil Dibuat';
            this.modalMessage = `DO baru (${newDONumber}) untuk ${newDO.nama} telah berhasil dicatat. Status awal: Diproses.`;

            // Reset form dan sembunyikan
            this.formDOBaru = { 
                nim: '', nama: '', ekspedisi: '', kodePaket: '', 
                tanggalKirim: new Date().toISOString().substring(0, 10) 
            };
            this.showAddForm = false;
        }
    }
});