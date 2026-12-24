// Dibuat siapkan.mjs dari SPEC.md dan rancangan/uji.md. Jangan diedit di sini.
globalThis.PlayUji = {
 "toko": {
  "nama": "Dapur Manis",
  "warna": "#8a2f2b"
 },
 "peta": "../peta.html",
 "kebutuhan": [
  {
   "id": "FR-1",
   "teks": "Melihat daftar kue, harganya, dan tanggal yang masih bisa dipesan.",
   "en": "See the cakes, their prices, and the available dates.",
   "kode": "2999f2",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e7de57",
     "keadaan": "Hari Jumat penuh, Sabtu masih ada jatah",
     "aksi": "Buka rak toko dan lihat tanggalnya",
     "harus": "Kue dan harganya tampil, Jumat bertanda penuh, Sabtu bisa dipilih",
     "jangan": "Semua tanggal terlihat sama",
     "en": {
      "keadaan": "Friday is full, Saturday still has slots",
      "aksi": "Open the shop and look at the dates",
      "harus": "The cakes and prices appear, Friday is marked full, Saturday can be picked",
      "jangan": "All the dates look the same"
     }
    },
    {
     "jenis": "negatif",
     "kode": "1a9031",
     "keadaan": "Nastar sudah disembunyikan penjual",
     "aksi": "Buka rak toko",
     "harus": "Nastar tidak ada di rak",
     "jangan": "Nastar masih bisa dipesan",
     "en": {
      "keadaan": "The seller hid the pineapple cookies",
      "aksi": "Open the shop",
      "harus": "The cookies are not on the shelf",
      "jangan": "The cookies can still be ordered"
     }
    },
    {
     "jenis": "batas",
     "kode": "d0be6a",
     "keadaan": "Hari Sabtu tersisa tepat 1 jatah",
     "aksi": "Lihat tanggal Sabtu",
     "harus": "Sabtu masih bisa dipilih",
     "jangan": "Sabtu bertanda penuh terlalu cepat",
     "en": {
      "keadaan": "Saturday has exactly 1 slot left",
      "aksi": "Look at Saturday",
      "harus": "Saturday can still be picked",
      "jangan": "Saturday is marked full too early"
     }
    }
   ]
  },
  {
   "id": "FR-2",
   "teks": "Mendaftar dan masuk ke akun.",
   "en": "Sign up and sign in to an account.",
   "kode": "ec5681",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b9f332",
     "keadaan": "Ani belum punya akun",
     "aksi": "Daftar, keluar, lalu masuk lagi",
     "harus": "Ani masuk dan melihat Pesanan saya",
     "jangan": "Ani diminta mendaftar lagi",
     "en": {
      "keadaan": "Ani has no account",
      "aksi": "Sign up, sign out, then sign in again",
      "harus": "Ani is signed in and sees My orders",
      "jangan": "Ani must sign up again"
     }
    },
    {
     "jenis": "negatif",
     "kode": "4081a4",
     "keadaan": "Ani sudah punya akun",
     "aksi": "Masuk dengan password yang salah",
     "harus": "Muncul \"Email atau password salah\"",
     "jangan": "Pesannya menyebut bahwa hanya password yang salah",
     "en": {
      "keadaan": "Ani has an account",
      "aksi": "Sign in with a wrong password",
      "harus": "The message says \"Wrong email or password\"",
      "jangan": "The message says that only the password is wrong"
     }
    },
    {
     "jenis": "batas",
     "kode": "2b129a",
     "keadaan": "Email Ani tersimpan dengan huruf kecil",
     "aksi": "Masuk dengan ANI@CONTOH.TEST",
     "harus": "Ani masuk ke akun yang sama",
     "jangan": "Terbuat dua akun untuk satu email",
     "en": {
      "keadaan": "Ani's email is stored in lowercase",
      "aksi": "Sign in with ANI@CONTOH.TEST",
      "harus": "Ani enters the same account",
      "jangan": "One email has two accounts"
     }
    }
   ]
  },
  {
   "id": "FR-3",
   "teks": "Memilih tanggal kirim, paling lambat 1 hari sebelumnya. Tanggal yang penuh dan hari libur tidak bisa dipilih.",
   "en": "Pick a delivery date, at least 1 day before. Full dates and days off cannot be picked.",
   "kode": "d7bc94",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "c0f8e7",
     "keadaan": "Hari ini Kamis",
     "aksi": "Pilih tanggal Sabtu",
     "harus": "Sabtu tersimpan di pesanan",
     "jangan": "Pesanan dibuat tanpa tanggal",
     "en": {
      "keadaan": "Today is Thursday",
      "aksi": "Pick Saturday",
      "harus": "The order is for Saturday",
      "jangan": "The order has no date"
     }
    },
    {
     "jenis": "negatif",
     "kode": "aa1ea7",
     "keadaan": "Hari ini Sabtu",
     "aksi": "Kirim pesanan untuk hari ini tanpa lewat tombol",
     "harus": "Ditolak dengan penjelasan paling lambat 1 hari sebelumnya",
     "jangan": "Pesanan mendadak masuk karena tombolnya saja yang dikunci",
     "en": {
      "keadaan": "Today is Saturday",
      "aksi": "Send an order for today without the button",
      "harus": "It is refused, and the text explains the 1 day limit",
      "jangan": "The order gets in because only the button was locked"
     }
    },
    {
     "jenis": "batas",
     "kode": "32c014",
     "keadaan": "Jam toko Jumat pukul 23.59",
     "aksi": "Pilih tanggal Sabtu dan buat pesanan",
     "harus": "Masih diterima karena harinya belum berganti",
     "jangan": "Ditolak padahal masih 1 hari sebelumnya",
     "en": {
      "keadaan": "The shop's clock says Friday, 23:59",
      "aksi": "Pick Saturday and create the order",
      "harus": "It is accepted because the day has not changed",
      "jangan": "It is refused although it is still 1 day before"
     }
    }
   ]
  },
  {
   "id": "FR-4",
   "teks": "Menulis permintaan khusus untuk setiap kue, paling panjang 200 huruf.",
   "en": "Write a special request for each cake, at most 200 characters.",
   "kode": "42e107",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "093f5f",
     "keadaan": "Ani memesan kue ulang tahun",
     "aksi": "Tulis \"Selamat ulang tahun, Dina\"",
     "harus": "Tulisannya terlihat di pesanan dan di daftar penjual",
     "jangan": "Penjual harus menanyakannya lewat chat",
     "en": {
      "keadaan": "Ani orders a birthday cake",
      "aksi": "Write \"Happy birthday, Dina\"",
      "harus": "The text appears in the order and in the seller's list",
      "jangan": "The seller must ask for it in a chat"
     }
    },
    {
     "jenis": "negatif",
     "kode": "b9ee0e",
     "keadaan": "Ani menulis 201 huruf",
     "aksi": "Buat pesanan",
     "harus": "Ditolak, kolomnya ditandai, dan tulisannya masih ada",
     "jangan": "Tulisannya dipotong diam-diam",
     "en": {
      "keadaan": "Ani writes 201 characters",
      "aksi": "Create the order",
      "harus": "It is refused, the field is marked, and the text stays",
      "jangan": "The text is cut without a warning"
     }
    },
    {
     "jenis": "batas",
     "kode": "53a244",
     "keadaan": "Ani menulis tepat 200 huruf dengan emoji",
     "aksi": "Buat pesanan",
     "harus": "Diterima dan tampil lengkap",
     "jangan": "Huruf terakhir hilang",
     "en": {
      "keadaan": "Ani writes exactly 200 characters with an emoji",
      "aksi": "Create the order",
      "harus": "It is accepted and shown in full",
      "jangan": "The last character is missing"
     }
    }
   ]
  },
  {
   "id": "FR-5",
   "teks": "Memilih kota untuk melihat ongkir, lalu membuat pesanan dengan alamat lengkap.",
   "en": "Pick a city to see the delivery cost, then create an order with a full address.",
   "kode": "226844",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "5f2ef6",
     "keadaan": "Keranjang Ani berisi satu kue",
     "aksi": "Pilih Bandung, isi alamat, buat pesanan",
     "harus": "Ongkir terlihat sebelum membayar, dan totalnya sama di pesanan",
     "jangan": "Ongkir baru muncul setelah uang ditarik",
     "en": {
      "keadaan": "Ani's cart has one cake",
      "aksi": "Pick Bandung, enter the address, create the order",
      "harus": "The delivery cost shows before payment, and the total is the same in the order",
      "jangan": "The delivery cost appears after the money is taken"
     }
    },
    {
     "jenis": "negatif",
     "kode": "726dfb",
     "keadaan": "Keranjang Ani berisi satu kue",
     "aksi": "Buat pesanan tanpa alamat",
     "harus": "Ditolak, dan kolom alamat ditandai",
     "jangan": "Pesanan dibuat tanpa tujuan",
     "en": {
      "keadaan": "Ani's cart has one cake",
      "aksi": "Create the order without an address",
      "harus": "It is refused, and the address field is marked",
      "jangan": "The order has no destination"
     }
    },
    {
     "jenis": "batas",
     "kode": "aa7e43",
     "keadaan": "Internet putus setelah Ani menekan Pesan",
     "aksi": "Tekan Pesan sekali lagi",
     "harus": "Tetap ada satu pesanan",
     "jangan": "Ani punya dua pesanan",
     "en": {
      "keadaan": "The internet stops after Ani clicks Order",
      "aksi": "Click Order one more time",
      "harus": "There is still one order",
      "jangan": "Ani has two orders"
     }
    }
   ]
  },
  {
   "id": "FR-6",
   "teks": "Membayar pesanan. Harganya mengikuti harga saat pesanan dibuat, dan jatah tanggalnya dicek lagi.",
   "en": "Pay for an order. The price is the price from the time of the order, and the slot for the date is checked again.",
   "kode": "f8ba7e",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "ac4352",
     "keadaan": "Pesanan Ani Rp250.000 menunggu bayar, Sabtu masih ada jatah",
     "aksi": "Bayar pesanan",
     "harus": "Pesanan lunas dan jatah Sabtu berkurang satu",
     "jangan": "Jatah Sabtu tidak berubah",
     "en": {
      "keadaan": "Ani's order of Rp250.000 is not paid, Saturday has slots",
      "aksi": "Pay for the order",
      "harus": "The order is paid and Saturday has one slot less",
      "jangan": "The Saturday slots do not change"
     }
    },
    {
     "jenis": "negatif",
     "kode": "81583f",
     "keadaan": "Batas memesan untuk Sabtu sudah lewat",
     "aksi": "Bayar pesanan untuk Sabtu",
     "harus": "Uang tidak ditarik, dan tanggal terdekat ditampilkan",
     "jangan": "Uang masuk untuk kue yang tidak sempat dibuat",
     "en": {
      "keadaan": "The deadline for Saturday has passed",
      "aksi": "Pay for the Saturday order",
      "harus": "No money is taken, and the nearest date is shown",
      "jangan": "Money arrives for a cake that cannot be made in time"
     }
    },
    {
     "jenis": "batas",
     "kode": "2d8569",
     "keadaan": "Internet Ani lambat",
     "aksi": "Tekan Bayar dua kali dengan cepat",
     "harus": "Uang ditarik sekali dan jatah berkurang satu",
     "jangan": "Jatah berkurang dua untuk satu pesanan",
     "en": {
      "keadaan": "Ani's internet is slow",
      "aksi": "Click Pay two times quickly",
      "harus": "The money is taken one time and one slot is used",
      "jangan": "One order uses two slots"
     }
    }
   ]
  },
  {
   "id": "FR-7",
   "teks": "Memindahkan pesanan yang belum dibayar ke tanggal lain, misalnya karena tanggalnya sudah penuh.",
   "en": "Move an unpaid order to another date, for example because its date is full.",
   "kode": "4073d1",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "7709d6",
     "keadaan": "Hari Sabtu penuh, pesanan Ani belum dibayar",
     "aksi": "Pindahkan ke Minggu, lalu bayar",
     "harus": "Pesanan menjadi untuk Minggu dan lunas",
     "jangan": "Ani harus mengisi semuanya dari awal",
     "en": {
      "keadaan": "Saturday is full, Ani's order is not paid",
      "aksi": "Move it to Sunday, then pay",
      "harus": "The order is for Sunday and is paid",
      "jangan": "Ani must enter everything again"
     }
    },
    {
     "jenis": "negatif",
     "kode": "405474",
     "keadaan": "Hari Minggu libur",
     "aksi": "Pindahkan pesanan ke Minggu",
     "harus": "Ditolak, dan tanggal lama tetap dipakai",
     "jangan": "Pesanan kehilangan tanggalnya",
     "en": {
      "keadaan": "Sunday is a day off",
      "aksi": "Move the order to Sunday",
      "harus": "It is refused, and the old date stays",
      "jangan": "The order loses its date"
     }
    },
    {
     "jenis": "batas",
     "kode": "f6ce9f",
     "keadaan": "Pesanan Ani baru saja lunas di HP lain",
     "aksi": "Pindahkan tanggalnya dari layar lama",
     "harus": "Ditolak karena sudah dibayar, dan jatahnya tidak berubah",
     "jangan": "Jatah di dua tanggal ikut terpakai",
     "en": {
      "keadaan": "Ani just paid for the order on another phone",
      "aksi": "Change the date on the old screen",
      "harus": "It is refused because it is paid, and the slots do not change",
      "jangan": "Slots on two dates are used"
     }
    }
   ]
  },
  {
   "id": "FR-8",
   "teks": "Membatalkan pesanan yang belum dibayar.",
   "en": "Cancel an order that is not paid.",
   "kode": "6d4a24",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "74a8da",
     "keadaan": "Pesanan Ani belum dibayar",
     "aksi": "Batalkan pesanan",
     "harus": "Statusnya menjadi batal dan masih terlihat di daftar",
     "jangan": "Pesanan hilang tanpa catatan",
     "en": {
      "keadaan": "Ani's order is not paid",
      "aksi": "Cancel the order",
      "harus": "The status changes to cancelled and the order stays in the list",
      "jangan": "The order disappears without a record"
     }
    },
    {
     "jenis": "negatif",
     "kode": "89fc0e",
     "keadaan": "Pesanan Ani sudah lunas",
     "aksi": "Batalkan pesanan",
     "harus": "Ditolak, dan muncul cara menghubungi penjual",
     "jangan": "Pesanan batal, tetapi uangnya tertahan",
     "en": {
      "keadaan": "Ani's order is paid",
      "aksi": "Cancel the order",
      "harus": "It is refused, and the screen shows how to contact the seller",
      "jangan": "The order is cancelled but the money stays in the shop"
     }
    },
    {
     "jenis": "batas",
     "kode": "c2a4d6",
     "keadaan": "Pembayaran sedang berjalan, jatah sudah diambil",
     "aksi": "Batalkan dari dua HP bersamaan",
     "harus": "Jatah dibuka tepat satu kali",
     "jangan": "Jatah bertambah dua",
     "en": {
      "keadaan": "A payment is in progress and a slot is taken",
      "aksi": "Cancel on two phones at the same time",
      "harus": "The slot opens exactly one time",
      "jangan": "Two slots open"
     }
    }
   ]
  },
  {
   "id": "FR-9",
   "teks": "Melihat pesanan miliknya sendiri beserta statusnya.",
   "en": "See your own orders with their status.",
   "kode": "234c68",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e07d50",
     "keadaan": "Ani punya dua pesanan",
     "aksi": "Buka Pesanan saya",
     "harus": "Dua pesanan tampil dengan tanggal dan statusnya",
     "jangan": "Hanya pesanan terbaru yang terlihat",
     "en": {
      "keadaan": "Ani has two orders",
      "aksi": "Open My orders",
      "harus": "Two orders appear with their dates and statuses",
      "jangan": "Only the latest order appears"
     }
    },
    {
     "jenis": "negatif",
     "kode": "77fb6b",
     "keadaan": "Budi masuk dengan akunnya sendiri",
     "aksi": "Buka alamat web pesanan milik Ani",
     "harus": "Muncul \"Pesanan tidak ditemukan\"",
     "jangan": "Alamat dan nomor HP Ani terlihat",
     "en": {
      "keadaan": "Budi is signed in with another account",
      "aksi": "Open the web address of Ani's order",
      "harus": "The message says \"Order not found\"",
      "jangan": "Ani's address and phone number appear"
     }
    },
    {
     "jenis": "batas",
     "kode": "760225",
     "keadaan": "Ani belum pernah memesan",
     "aksi": "Buka Pesanan saya",
     "harus": "Muncul \"Belum ada pesanan\" dan tombol Lihat barang",
     "jangan": "Halaman error karena daftarnya kosong",
     "en": {
      "keadaan": "Ani has never ordered",
      "aksi": "Open My orders",
      "harus": "The page says \"No orders yet\" and has a button to see products",
      "jangan": "An error page because the list is empty"
     }
    }
   ]
  },
  {
   "id": "FR-10",
   "teks": "Mengganti password yang lupa lewat tautan di email.",
   "en": "Change a forgotten password with a link in an email.",
   "kode": "db2d4c",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "af03c0",
     "keadaan": "Ani lupa password",
     "aksi": "Minta tautan, lalu buat password baru",
     "harus": "Ani masuk dengan password baru",
     "jangan": "Password lama masih bisa dipakai",
     "en": {
      "keadaan": "Ani forgot the password",
      "aksi": "Ask for a link, then set a new password",
      "harus": "Ani signs in with the new password",
      "jangan": "The old password still works"
     }
    },
    {
     "jenis": "negatif",
     "kode": "955aa5",
     "keadaan": "Email itu tidak terdaftar",
     "aksi": "Minta tautan untuk email itu",
     "harus": "Pesannya sama dengan email yang terdaftar",
     "jangan": "Pesannya membocorkan siapa yang punya akun",
     "en": {
      "keadaan": "That email has no account",
      "aksi": "Ask for a link for that email",
      "harus": "The message is the same as for a known email",
      "jangan": "The message reveals who has an account"
     }
    },
    {
     "jenis": "batas",
     "kode": "1a8247",
     "keadaan": "Tautannya sudah dipakai sekali",
     "aksi": "Buka tautan yang sama lagi",
     "harus": "Ditolak, dan ada tombol Kirim lagi",
     "jangan": "Password bisa diganti lagi dengan tautan lama",
     "en": {
      "keadaan": "The link was used one time",
      "aksi": "Open the same link again",
      "harus": "It is refused, and there is a Send again button",
      "jangan": "The old link can change the password again"
     }
    }
   ]
  },
  {
   "id": "FR-11",
   "teks": "Menambah kue, mengubah harga, dan menyembunyikan kue yang tidak dijual lagi.",
   "en": "Add a cake, change its price, and hide a cake that is no longer sold.",
   "kode": "380f62",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "22588d",
     "keadaan": "Brownies dijual Rp95.000",
     "aksi": "Ubah harganya menjadi Rp99.000",
     "harus": "Rak menampilkan Rp99.000",
     "jangan": "Pesanan lama ikut naik harganya",
     "en": {
      "keadaan": "Brownies cost Rp95.000",
      "aksi": "Change the price to Rp99.000",
      "harus": "The shelf shows Rp99.000",
      "jangan": "The price of old orders changes too"
     }
    },
    {
     "jenis": "negatif",
     "kode": "4a397e",
     "keadaan": "Penjual salah ketik",
     "aksi": "Isi harga dengan 0",
     "harus": "Ditolak dan harga lama tetap dipakai",
     "jangan": "Kue dijual gratis",
     "en": {
      "keadaan": "The seller makes a typing error",
      "aksi": "Enter 0 as the price",
      "harus": "It is refused and the old price stays",
      "jangan": "The cake is free"
     }
    },
    {
     "jenis": "batas",
     "kode": "f5347c",
     "keadaan": "Ani sudah memesan dengan harga lama, belum membayar",
     "aksi": "Ubah harga, lalu Ani membayar",
     "harus": "Ani membayar harga saat memesan",
     "jangan": "Ani ditagih harga baru tanpa diberi tahu",
     "en": {
      "keadaan": "Ani ordered at the old price and has not paid",
      "aksi": "Change the price, then Ani pays",
      "harus": "Ani pays the price from the time of the order",
      "jangan": "Ani pays the new price without a warning"
     }
    }
   ]
  },
  {
   "id": "FR-12",
   "teks": "Mengatur jumlah pesanan per hari dan hari libur.",
   "en": "Set the number of orders per day and the days off.",
   "kode": "abf868",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "5c3236",
     "keadaan": "Batas hari Minggu 20 pesanan",
     "aksi": "Tandai Minggu sebagai hari libur",
     "harus": "Minggu tidak bisa dipilih lagi di toko",
     "jangan": "Pembeli masih bisa memesan untuk Minggu",
     "en": {
      "keadaan": "The Sunday limit is 20 orders",
      "aksi": "Mark Sunday as a day off",
      "harus": "Sunday can no longer be picked in the shop",
      "jangan": "Buyers can still order for Sunday"
     }
    },
    {
     "jenis": "negatif",
     "kode": "e649bb",
     "keadaan": "Hari Sabtu sudah terisi 15 pesanan",
     "aksi": "Turunkan batas Sabtu menjadi 10",
     "harus": "Ditolak, dan tertulis sudah ada 15 pesanan",
     "jangan": "Lima pesanan yang sudah dibayar hilang",
     "en": {
      "keadaan": "Saturday already has 15 orders",
      "aksi": "Lower the Saturday limit to 10",
      "harus": "It is refused, and the text says that there are 15 orders",
      "jangan": "Five paid orders disappear"
     }
    },
    {
     "jenis": "batas",
     "kode": "c6087d",
     "keadaan": "Hari Sabtu sudah terisi 15 pesanan",
     "aksi": "Turunkan batas Sabtu menjadi tepat 15",
     "harus": "Diterima, dan Sabtu langsung penuh",
     "jangan": "Masih ada satu pesanan yang bisa masuk",
     "en": {
      "keadaan": "Saturday already has 15 orders",
      "aksi": "Lower the Saturday limit to exactly 15",
      "harus": "It is accepted, and Saturday is full immediately",
      "jangan": "One more order can get in"
     }
    }
   ]
  },
  {
   "id": "FR-13",
   "teks": "Melihat daftar kue yang harus dibuat untuk satu hari, beserta permintaan khususnya.",
   "en": "See the cakes to make for one day, with their special requests.",
   "kode": "69e46d",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "766abd",
     "keadaan": "Dua pesanan lunas untuk Sabtu, masing-masing satu brownies",
     "aksi": "Buka daftar untuk Sabtu",
     "harus": "Tertulis 2 brownies dan permintaan khususnya",
     "jangan": "Penjual harus menjumlahkan sendiri",
     "en": {
      "keadaan": "Two paid orders for Saturday have one brownie box each",
      "aksi": "Open the list for Saturday",
      "harus": "It shows 2 brownie boxes and the special requests",
      "jangan": "The seller must add the numbers"
     }
    },
    {
     "jenis": "negatif",
     "kode": "0e002c",
     "keadaan": "Satu pesanan untuk Sabtu belum dibayar",
     "aksi": "Buka daftar untuk Sabtu",
     "harus": "Pesanan itu tidak ikut dihitung",
     "jangan": "Kue dibuat untuk pesanan yang belum dibayar",
     "en": {
      "keadaan": "One order for Saturday is not paid",
      "aksi": "Open the list for Saturday",
      "harus": "That order is not counted",
      "jangan": "A cake is made for an order that is not paid"
     }
    },
    {
     "jenis": "batas",
     "kode": "e3c240",
     "keadaan": "Belum ada pesanan untuk Senin",
     "aksi": "Buka daftar untuk Senin",
     "harus": "Muncul \"Belum ada yang harus dibuat untuk hari ini\"",
     "jangan": "Daftar hari sebelumnya yang tampil",
     "en": {
      "keadaan": "There are no orders for Monday",
      "aksi": "Open the list for Monday",
      "harus": "The page says \"There is nothing to make for this day\"",
      "jangan": "The list of the previous day appears"
     }
    }
   ]
  },
  {
   "id": "FR-14",
   "teks": "Melihat semua pesanan dan menandai yang sudah dikirim.",
   "en": "See all orders and mark the ones that were sent.",
   "kode": "dd09c9",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "ca6aed",
     "keadaan": "Pesanan 101 sudah lunas",
     "aksi": "Tandai dikirim",
     "harus": "Status Ani berubah menjadi Dikirim",
     "jangan": "Status hanya berubah di layar penjual",
     "en": {
      "keadaan": "Order 101 is paid",
      "aksi": "Mark it as sent",
      "harus": "Ani's status changes to Sent",
      "jangan": "The status changes only on the seller's screen"
     }
    },
    {
     "jenis": "negatif",
     "kode": "32fc0d",
     "keadaan": "Pesanan 102 belum dibayar",
     "aksi": "Tandai dikirim",
     "harus": "Ditolak dan statusnya tetap Menunggu bayar",
     "jangan": "Kue dikirim sebelum uangnya masuk",
     "en": {
      "keadaan": "Order 102 is not paid",
      "aksi": "Mark it as sent",
      "harus": "It is refused and the status stays Waiting for payment",
      "jangan": "The cake is sent before the money arrives"
     }
    },
    {
     "jenis": "batas",
     "kode": "7ab35f",
     "keadaan": "Pesanan 101 sudah ditandai dikirim",
     "aksi": "Tekan Tandai dikirim sekali lagi",
     "harus": "Statusnya tetap, dan tidak ada kabar kedua",
     "jangan": "Ani mendapat dua kabar",
     "en": {
      "keadaan": "Order 101 is already marked as sent",
      "aksi": "Click Mark as sent one more time",
      "harus": "The status stays, and there is no second message",
      "jangan": "Ani gets two messages"
     }
    }
   ]
  },
  {
   "id": "FR-15",
   "teks": "Menerima kabar pembayaran, mengubah pesanan menjadi lunas, lalu mengabari pembeli dan penjual lewat email.",
   "en": "Receive the payment message, change the order to paid, then email the buyer and the seller.",
   "kode": "7298cf",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e3c0a2",
     "keadaan": "Ani baru saja membayar",
     "aksi": "Kabar lunas tiba dari layanan pembayaran",
     "harus": "Pesanan lunas, lalu Ani dan penjual mendapat email",
     "jangan": "Penjual harus memeriksa rekening sendiri",
     "en": {
      "keadaan": "Ani just paid",
      "aksi": "The payment message arrives",
      "harus": "The order is paid, then Ani and the seller get an email",
      "jangan": "The seller must check the bank account"
     }
    },
    {
     "jenis": "negatif",
     "kode": "75ff5d",
     "keadaan": "Seseorang mengirim kabar lunas palsu",
     "aksi": "Terima kabar tanpa tanda tangan yang benar",
     "harus": "Ditolak, dan statusnya ditanyakan ke layanan pembayaran",
     "jangan": "Pesanan menjadi lunas tanpa uang",
     "en": {
      "keadaan": "Someone sends a false payment message",
      "aksi": "Receive a message without a correct signature",
      "harus": "It is refused, and the shop asks the payment service",
      "jangan": "The order is paid without money"
     }
    },
    {
     "jenis": "batas",
     "kode": "d93f3a",
     "keadaan": "Ani membayar Jumat 23.58, kabarnya tiba Sabtu 00.03",
     "aksi": "Terima kabar lunas untuk hari Sabtu",
     "harus": "Pesanan tetap lunas karena jatahnya sudah disisihkan",
     "jangan": "Pesanan ditolak padahal Ani membayar tepat waktu",
     "en": {
      "keadaan": "Ani paid on Friday at 23:58, the message arrives on Saturday at 00:03",
      "aksi": "Receive the payment message for Saturday",
      "harus": "The order is paid because its slot was on hold",
      "jangan": "The order is refused although Ani paid in time"
     }
    }
   ]
  },
  {
   "id": "FR-16",
   "teks": "Mengembalikan uang yang masuk untuk pesanan yang sudah batal.",
   "en": "Return money that arrives for a cancelled order.",
   "kode": "a855e2",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "5d703b",
     "keadaan": "Pesanan Ani batal, lalu uangnya masuk",
     "aksi": "Terima kabar lunas yang terlambat",
     "harus": "Satu pengembalian uang dibuat dan pesanan tetap batal",
     "jangan": "Uang Ani tertahan di toko",
     "en": {
      "keadaan": "Ani's order is cancelled, then the money arrives",
      "aksi": "Receive the late payment message",
      "harus": "One refund is created and the order stays cancelled",
      "jangan": "Ani's money stays in the shop"
     }
    },
    {
     "jenis": "negatif",
     "kode": "31e0a3",
     "keadaan": "Pembayaran Ani gagal",
     "aksi": "Terima kabar gagal",
     "harus": "Tidak ada pengembalian uang yang dibuat",
     "jangan": "Toko mengirim uang yang tidak pernah masuk",
     "en": {
      "keadaan": "Ani's payment failed",
      "aksi": "Receive the failure message",
      "harus": "No refund is created",
      "jangan": "The shop sends money that never arrived"
     }
    },
    {
     "jenis": "batas",
     "kode": "9348a9",
     "keadaan": "Kabar terlambat yang sama tiba dua kali",
     "aksi": "Terima keduanya",
     "harus": "Uang dikembalikan tepat satu kali",
     "jangan": "Uang Ani dikembalikan dua kali",
     "en": {
      "keadaan": "The same late message arrives two times",
      "aksi": "Receive both",
      "harus": "The money goes back exactly one time",
      "jangan": "Ani gets the refund two times"
     }
    }
   ]
  },
  {
   "id": "FR-17",
   "teks": "Membatalkan pesanan yang belum dibayar dalam 24 jam, atau lebih cepat kalau batas memesannya sudah lewat.",
   "en": "Cancel an order that is not paid in 24 hours, or earlier if its order deadline has passed.",
   "kode": "2152fa",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "cf7589",
     "keadaan": "Pesanan belum dibayar selama 24 jam",
     "aksi": "Biarkan batas waktunya lewat",
     "harus": "Pesanan menjadi batal sendiri",
     "jangan": "Pesanan menunggu selamanya",
     "en": {
      "keadaan": "An order is not paid for 24 hours",
      "aksi": "Let the time limit pass",
      "harus": "The order is cancelled automatically",
      "jangan": "The order waits forever"
     }
    },
    {
     "jenis": "negatif",
     "kode": "d37a63",
     "keadaan": "Pesanan sudah lunas sejak kemarin",
     "aksi": "Biarkan 24 jam lewat",
     "harus": "Pesanan tetap lunas",
     "jangan": "Pesanan yang sudah dibayar ikut batal",
     "en": {
      "keadaan": "An order was paid yesterday",
      "aksi": "Let 24 hours pass",
      "harus": "The order stays paid",
      "jangan": "A paid order is cancelled"
     }
    },
    {
     "jenis": "batas",
     "kode": "f42860",
     "keadaan": "Jumat pukul 20.00, Ani memesan untuk Sabtu",
     "aksi": "Biarkan sampai lewat pukul 23.59",
     "harus": "Pesanan batal saat batas memesannya lewat, tidak menunggu 24 jam",
     "jangan": "Pesanan masih bisa dibayar pada hari Sabtu",
     "en": {
      "keadaan": "On Friday at 20:00, Ani orders for Saturday",
      "aksi": "Wait until after 23:59",
      "harus": "The order is cancelled at the order deadline, not after 24 hours",
      "jangan": "The order can still be paid on Saturday"
     }
    }
   ]
  },
  {
   "id": "NFR-1",
   "teks": "Cepat: daftar kue tampil dalam 3 detik di HP dengan internet 4G.",
   "en": "Fast: the list of cakes appears in 3 seconds on a phone with 4G.",
   "kode": "30d602",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "76315a",
     "keadaan": "Toko berisi 20 kue",
     "aksi": "Buka di HP dengan internet 4G",
     "harus": "Daftar kue tampil dalam 3 detik",
     "jangan": "Layar kosong lebih dari 3 detik",
     "en": {
      "keadaan": "The shop has 20 cakes",
      "aksi": "Open it on a phone with 4G",
      "harus": "The list appears in 3 seconds",
      "jangan": "The screen is empty for more than 3 seconds"
     }
    },
    {
     "jenis": "negatif",
     "kode": "ce8a7e",
     "keadaan": "Satu foto gagal dimuat",
     "aksi": "Buka rak toko",
     "harus": "Kue lain tetap tampil, dan yang gagal memakai kotak polos",
     "jangan": "Seluruh rak ikut gagal",
     "en": {
      "keadaan": "One photo does not load",
      "aksi": "Open the shop",
      "harus": "The other cakes appear, and that photo is a plain box",
      "jangan": "The whole shelf fails"
     }
    },
    {
     "jenis": "batas",
     "kode": "037134",
     "keadaan": "Toko berisi 5.000 kue latihan",
     "aksi": "Buka di HP dengan internet 4G",
     "harus": "24 kue pertama tetap tampil dalam 3 detik",
     "jangan": "Semua 5.000 kue dimuat sekaligus",
     "en": {
      "keadaan": "The shop has 5,000 practice cakes",
      "aksi": "Open it on a phone with 4G",
      "harus": "The first 24 cakes appear in 3 seconds",
      "jangan": "All 5,000 cakes load at one time"
     }
    }
   ]
  },
  {
   "id": "NFR-2",
   "teks": "Aman: pesanan hanya bisa dibuka oleh pembelinya dan penjual, dan akun lain selalu ditolak.",
   "en": "Secure: only the buyer and the seller can open an order. Other accounts are always refused.",
   "kode": "d4ff08",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "c36788",
     "keadaan": "Penjual masuk dengan akunnya",
     "aksi": "Buka pesanan Ani",
     "harus": "Isi pesanan dan alamat kirim terlihat",
     "jangan": "Penjual tidak tahu harus mengirim ke mana",
     "en": {
      "keadaan": "The seller is signed in",
      "aksi": "Open Ani's order",
      "harus": "The contents and delivery address appear",
      "jangan": "The seller does not know the destination"
     }
    },
    {
     "jenis": "negatif",
     "kode": "95285a",
     "keadaan": "Budi masuk sebagai pembeli",
     "aksi": "Kirim permintaan untuk mengubah jatah hari Sabtu",
     "harus": "Ditolak backend, dan jatahnya tidak berubah",
     "jangan": "Berhasil karena hanya tombolnya yang disembunyikan",
     "en": {
      "keadaan": "Budi is signed in as a buyer",
      "aksi": "Send a request to change the Saturday slots",
      "harus": "The backend refuses it, and the slots do not change",
      "jangan": "It works because only the button was hidden"
     }
    },
    {
     "jenis": "batas",
     "kode": "7d3d39",
     "keadaan": "Halaman pesanan Ani masih terbuka di HP lama",
     "aksi": "Keluar dari akun, lalu muat ulang di HP lama",
     "harus": "Diminta masuk lagi",
     "jangan": "Alamat Ani masih terlihat di HP lama",
     "en": {
      "keadaan": "Ani's order page is still open on an old phone",
      "aksi": "Sign out, then reload the page on the old phone",
      "harus": "The page asks for sign-in",
      "jangan": "Ani's address still appears on the old phone"
     }
    }
   ]
  },
  {
   "id": "NFR-3",
   "teks": "Kuat saat ramai: toko tetap lancar dan jatah per hari tidak pernah terlewati saat 100 pembeli membukanya bersamaan.",
   "en": "Strong when busy: the shop stays smooth and the daily slots are never exceeded when 100 buyers open it at the same time.",
   "kode": "835f60",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "682f51",
     "keadaan": "100 pembeli membuka toko bersamaan",
     "aksi": "Buka rak toko",
     "harus": "Semua melihat daftar kue dalam 3 detik",
     "jangan": "Sebagian mendapat halaman error",
     "en": {
      "keadaan": "100 buyers open the shop at the same time",
      "aksi": "Open the shelf",
      "harus": "Everyone sees the cakes in 3 seconds",
      "jangan": "Some buyers get an error page"
     }
    },
    {
     "jenis": "negatif",
     "kode": "8880aa",
     "keadaan": "Hari Sabtu sudah terisi 20 dari 20",
     "aksi": "Sepuluh pembeli membayar untuk Sabtu",
     "harus": "Semua ditolak tanpa uang ditarik",
     "jangan": "Ada pesanan ke-21",
     "en": {
      "keadaan": "Saturday has 20 of 20 orders",
      "aksi": "Ten buyers pay for Saturday",
      "harus": "All are refused and no money is taken",
      "jangan": "There is an order number 21"
     }
    },
    {
     "jenis": "batas",
     "kode": "0e39fc",
     "keadaan": "Hari Sabtu masih kosong, batasnya 20",
     "aksi": "100 pembeli membayar bersamaan",
     "harus": "Tepat 20 pesanan lunas",
     "jangan": "Pesanan ke-21 ikut lunas",
     "en": {
      "keadaan": "Saturday is empty, the limit is 20",
      "aksi": "100 buyers pay at the same time",
      "harus": "Exactly 20 orders are paid",
      "jangan": "Order number 21 is paid too"
     }
    }
   ]
  },
  {
   "id": "NFR-4",
   "teks": "Bisa pulih: kalau toko mati, toko hidup lagi dalam 4 jam, dan data yang hilang paling banyak satu hari.",
   "en": "Recoverable: if the shop stops, it works again in 4 hours, and at most one day of data is lost.",
   "kode": "dad0d5",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b82c65",
     "keadaan": "Ada cadangan dari tadi malam",
     "aksi": "Pulihkan ke server baru",
     "harus": "Toko hidup lagi dalam 4 jam",
     "jangan": "Tidak ada yang tahu caranya",
     "en": {
      "keadaan": "There is a backup from last night",
      "aksi": "Restore it to a new server",
      "harus": "The shop works again in 4 hours",
      "jangan": "No one knows the procedure"
     }
    },
    {
     "jenis": "negatif",
     "kode": "4f8a16",
     "keadaan": "File cadangan rusak",
     "aksi": "Jalankan pemeriksaan cadangan",
     "harus": "Penjual dikabari bahwa cadangannya rusak",
     "jangan": "Kerusakannya baru ketahuan saat dibutuhkan",
     "en": {
      "keadaan": "The backup file is damaged",
      "aksi": "Run the backup check",
      "harus": "The seller is told that the backup is damaged",
      "jangan": "The damage is found only when the backup is needed"
     }
    },
    {
     "jenis": "batas",
     "kode": "58a490",
     "keadaan": "Server hilang tepat sebelum cadangan malam ini",
     "aksi": "Pulihkan cadangan kemarin",
     "harus": "Yang hilang paling banyak satu hari, dan pembayarannya dicocokkan lagi",
     "jangan": "Jatah hari Sabtu terisi dobel karena pesanan yang hilang",
     "en": {
      "keadaan": "The server fails just before tonight's backup",
      "aksi": "Restore yesterday's backup",
      "harus": "At most one day is lost, and the payments are matched again",
      "jangan": "Saturday gets too many orders because of the lost ones"
     }
    }
   ]
  },
  {
   "id": "NFR-5",
   "teks": "Mudah dipakai: minimal 4 dari 5 orang baru berhasil belanja di HP tanpa bertanya.",
   "en": "Easy to use: at least 4 of 5 new people can buy on a phone without a question.",
   "kode": "8aa9d7",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "805049",
     "keadaan": "Lima orang baru memegang HP",
     "aksi": "Minta mereka memesan kue untuk Sabtu",
     "harus": "Minimal 4 orang berhasil tanpa bertanya",
     "jangan": "Pemilik toko membantu menekan tombol",
     "en": {
      "keadaan": "Five new people have a phone",
      "aksi": "Ask them to order a cake for Saturday",
      "harus": "At least 4 people succeed without a question",
      "jangan": "The shop owner helps to press the buttons"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f7e2c5",
     "keadaan": "Satu orang memilih tanggal yang penuh",
     "aksi": "Lihat apa yang terjadi",
     "harus": "Tanggalnya tidak bisa ditekan dan tertulis penuh",
     "jangan": "Tombolnya diam tanpa penjelasan",
     "en": {
      "keadaan": "One person picks a full date",
      "aksi": "See what happens",
      "harus": "The date cannot be pressed and says full",
      "jangan": "The button does nothing and gives no reason"
     }
    },
    {
     "jenis": "batas",
     "kode": "5a9349",
     "keadaan": "Hanya 3 dari 5 orang yang berhasil",
     "aksi": "Bandingkan dengan targetnya",
     "harus": "Belum tercapai, dan satu perbaikan dipilih sebelum mencoba lagi",
     "jangan": "Dibulatkan menjadi berhasil",
     "en": {
      "keadaan": "Only 3 of 5 people succeed",
      "aksi": "Compare this with the target",
      "harus": "The target is not met, and one improvement is selected before the next test",
      "jangan": "The result is rounded up to a success"
     }
    }
   ]
  },
  {
   "id": "NFR-6",
   "teks": "Tepat waktu: semua batas tanggal dihitung dengan jam toko (WIB), tidak pernah dengan jam di HP pembeli.",
   "en": "On time: all date limits use the shop's clock (WIB), never the clock on a buyer's phone.",
   "kode": "af2639",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "709b61",
     "keadaan": "Pembeli berada di Jayapura, jamnya WIT",
     "aksi": "Pilih tanggal di toko",
     "harus": "Batasnya tertulis dan dihitung dalam WIB",
     "jangan": "Batasnya bergeser dua jam",
     "en": {
      "keadaan": "The buyer is in Jayapura, in another time zone",
      "aksi": "Pick a date in the shop",
      "harus": "The deadline is shown and calculated in WIB",
      "jangan": "The deadline moves by two hours"
     }
    },
    {
     "jenis": "negatif",
     "kode": "b23d28",
     "keadaan": "Jam HP Ani dimundurkan satu hari",
     "aksi": "Pesan untuk tanggal yang batasnya sudah lewat",
     "harus": "Ditolak karena backend memakai jam toko",
     "jangan": "Pesanan diterima karena jam HP-nya mundur",
     "en": {
      "keadaan": "The clock on Ani's phone is one day behind",
      "aksi": "Order for a date after its deadline",
      "harus": "It is refused because the backend uses the shop's clock",
      "jangan": "The order is accepted because of the phone's clock"
     }
    },
    {
     "jenis": "batas",
     "kode": "8cc2bf",
     "keadaan": "Server memakai jam UTC, di toko sudah Sabtu pukul 00.01",
     "aksi": "Pesan untuk hari Sabtu",
     "harus": "Ditolak karena di toko harinya sudah berganti",
     "jangan": "Masih diterima karena di server masih Jumat",
     "en": {
      "keadaan": "The server uses UTC, the shop's time is Saturday, 00:01",
      "aksi": "Order for Saturday",
      "harus": "It is refused because the day has changed at the shop",
      "jangan": "It is accepted because the server still says Friday"
     }
    }
   ]
  }
 ]
};
