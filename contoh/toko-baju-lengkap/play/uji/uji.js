// Dibuat siapkan.mjs dari SPEC.md dan rancangan/uji.md. Jangan diedit di sini.
globalThis.PlayUji = {
 "toko": {
  "nama": "Toko Benang",
  "warna": "#27408b"
 },
 "peta": "../peta.html",
 "kebutuhan": [
  {
   "id": "FR-1",
   "teks": "Melihat daftar baju, mencari baju, dan melihat sisa stok tiap ukuran.",
   "en": "Look at the list of clothes, search for clothes, and see the stock of each size.",
   "kode": "83e5e5",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "70ef5c",
     "keadaan": "Ada tiga baju linen yang dijual",
     "aksi": "Cari \"linen\"",
     "harus": "Tiga baju linen muncul dengan harga dan sisa stoknya",
     "jangan": "Baju yang bukan linen ikut muncul",
     "en": {
      "keadaan": "There are three linen shirts for sale",
      "aksi": "Search for \"linen\"",
      "harus": "Three linen shirts show with their price and stock",
      "jangan": "Shirts that are not linen also show"
     }
    },
    {
     "jenis": "negatif",
     "kode": "3620ca",
     "keadaan": "Tidak ada baju bernama \"sepatu\"",
     "aksi": "Cari \"sepatu\"",
     "harus": "Muncul \"Belum ada baju yang cocok\" dan tombol Lihat semua",
     "jangan": "Layar kosong tanpa penjelasan",
     "en": {
      "keadaan": "There is no item named \"shoes\"",
      "aksi": "Search for \"shoes\"",
      "harus": "The page shows \"No items match\" and a See all button",
      "jangan": "The screen is empty without an explanation"
     }
    },
    {
     "jenis": "batas",
     "kode": "b981cb",
     "keadaan": "Kemeja Linen M tersisa tepat 1",
     "aksi": "Buka Detail baju",
     "harus": "Ukuran M masih bisa dipilih dan tertulis sisa 1",
     "jangan": "Tertulis habis karena angkanya kecil",
     "en": {
      "keadaan": "Exactly 1 Linen Shirt M is left",
      "aksi": "Open the item details",
      "harus": "You can still select size M, and it shows 1 left",
      "jangan": "It shows sold out because the number is small"
     }
    }
   ]
  },
  {
   "id": "FR-2",
   "teks": "Mendaftar dan masuk ke akun.",
   "en": "Sign up and sign in to an account.",
   "kode": "2abba7",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "3e4bbe",
     "keadaan": "Ani belum punya akun",
     "aksi": "Daftar, keluar, lalu masuk lagi",
     "harus": "Ani masuk dan melihat halaman Pesanan saya",
     "jangan": "Ani diminta mendaftar lagi",
     "en": {
      "keadaan": "Ani has no account yet",
      "aksi": "Sign up, sign out, then sign in again",
      "harus": "Ani is signed in and sees My orders",
      "jangan": "Ani must sign up again"
     }
    },
    {
     "jenis": "negatif",
     "kode": "cb1998",
     "keadaan": "Ani sudah punya akun",
     "aksi": "Masuk dengan password yang salah",
     "harus": "Ditolak dengan pesan \"Email atau password salah\"",
     "jangan": "Pesannya menyebut bahwa hanya password yang salah",
     "en": {
      "keadaan": "Ani has an account",
      "aksi": "Sign in with the wrong password",
      "harus": "The shop refuses with \"Wrong email or password\"",
      "jangan": "The message tells that only the password is wrong"
     }
    },
    {
     "jenis": "batas",
     "kode": "13cacb",
     "keadaan": "Email Ani tersimpan dengan huruf kecil",
     "aksi": "Masuk dengan huruf besar: ANI@CONTOH.TEST",
     "harus": "Ani tetap masuk ke akun yang sama",
     "jangan": "Terbuat dua akun untuk satu email",
     "en": {
      "keadaan": "Ani's email is saved in small letters",
      "aksi": "Sign in with capital letters: ANI@EXAMPLE.TEST",
      "harus": "Ani gets into the same account",
      "jangan": "There are two accounts for one email"
     }
    }
   ]
  },
  {
   "id": "FR-3",
   "teks": "Memilih kota di keranjang untuk melihat ongkir, lalu membuat pesanan dengan alamat lengkap.",
   "en": "Select a city in the cart to see the delivery fee, then make an order with a full address.",
   "kode": "b916d2",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "2bd868",
     "keadaan": "Keranjang Ani berisi satu kemeja",
     "aksi": "Pilih kota Bandung, isi alamat, buat pesanan",
     "harus": "Ongkir terlihat sebelum membayar, dan totalnya sama di pesanan",
     "jangan": "Ongkir baru muncul setelah uang ditarik",
     "en": {
      "keadaan": "Ani's cart has one shirt",
      "aksi": "Select Bandung, enter the address, make the order",
      "harus": "The delivery fee shows before payment, and the total is the same in the order",
      "jangan": "The delivery fee shows only after the money is taken"
     }
    },
    {
     "jenis": "negatif",
     "kode": "716392",
     "keadaan": "Keranjang Ani berisi satu kemeja",
     "aksi": "Buat pesanan tanpa alamat",
     "harus": "Ditolak, dan kolom alamat ditandai",
     "jangan": "Pesanan tetap dibuat tanpa tujuan",
     "en": {
      "keadaan": "Ani's cart has one shirt",
      "aksi": "Make the order without an address",
      "harus": "The shop refuses and marks the address field",
      "jangan": "The order is made without a destination"
     }
    },
    {
     "jenis": "batas",
     "kode": "64eaff",
     "keadaan": "Kota Ani belum ada di daftar ongkir",
     "aksi": "Pilih kota itu",
     "harus": "Muncul \"Kami belum mengirim ke kota ini\" sebelum membayar",
     "jangan": "Ongkir dihitung nol rupiah",
     "en": {
      "keadaan": "Ani's city is not on the delivery list",
      "aksi": "Select that city",
      "harus": "The page shows \"We do not deliver to this city yet\" before payment",
      "jangan": "The delivery fee becomes zero"
     }
    }
   ]
  },
  {
   "id": "FR-4",
   "teks": "Membayar pesanan. Harganya mengikuti harga saat pesanan dibuat.",
   "en": "Pay for an order. The price is the price from the time of the order.",
   "kode": "2e3afe",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "07d437",
     "keadaan": "Pesanan Ani menunggu bayar Rp150.000",
     "aksi": "Bayar pesanan",
     "harus": "Pesanan menjadi lunas dan uang ditarik Rp150.000",
     "jangan": "Stok tidak berkurang",
     "en": {
      "keadaan": "Ani's order waits for a payment of Rp150,000",
      "aksi": "Pay the order",
      "harus": "The order is paid and Rp150,000 is taken",
      "jangan": "The stock does not decrease"
     }
    },
    {
     "jenis": "negatif",
     "kode": "db0cc3",
     "keadaan": "Harga dari browser diubah menjadi Rp1",
     "aksi": "Kirim pembayaran",
     "harus": "Toko tetap menagih harga dari catatannya sendiri",
     "jangan": "Pesanan lunas dengan Rp1",
     "en": {
      "keadaan": "The price in the browser is changed to Rp1",
      "aksi": "Send the payment",
      "harus": "The shop still uses the price from its own records",
      "jangan": "The order is paid with Rp1"
     }
    },
    {
     "jenis": "batas",
     "kode": "feaf40",
     "keadaan": "Internet Ani lambat",
     "aksi": "Tekan Bayar dua kali dengan cepat",
     "harus": "Uang ditarik tepat satu kali",
     "jangan": "Ada dua pembayaran untuk satu pesanan",
     "en": {
      "keadaan": "Ani's internet is slow",
      "aksi": "Press Pay two times quickly",
      "harus": "The money is taken exactly one time",
      "jangan": "There are two payments for one order"
     }
    }
   ]
  },
  {
   "id": "FR-5",
   "teks": "Membatalkan pesanan yang belum lunas.",
   "en": "Cancel an order that is not paid.",
   "kode": "9479de",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "18d293",
     "keadaan": "Pesanan Ani belum dibayar",
     "aksi": "Batalkan pesanan",
     "harus": "Pesanan batal dan bajunya kembali ke rak",
     "jangan": "Pesanan hilang tanpa catatan",
     "en": {
      "keadaan": "Ani's order is not paid",
      "aksi": "Cancel the order",
      "harus": "The order is cancelled and the shirt goes back to the shelf",
      "jangan": "The order disappears without a record"
     }
    },
    {
     "jenis": "negatif",
     "kode": "de853a",
     "keadaan": "Pesanan Ani sudah dikirim",
     "aksi": "Batalkan pesanan",
     "harus": "Ditolak, dan Ani diarahkan ke permintaan tukar",
     "jangan": "Pesanan batal padahal paketnya di jalan",
     "en": {
      "keadaan": "Ani's order was already sent",
      "aksi": "Cancel the order",
      "harus": "The shop refuses and shows Ani how to ask for an exchange",
      "jangan": "The order is cancelled while the package is on its way"
     }
    },
    {
     "jenis": "batas",
     "kode": "807c65",
     "keadaan": "Ani membuka pesanan di HP dan laptop",
     "aksi": "Batalkan dari dua tempat bersamaan",
     "harus": "Stok kembali tepat satu kali",
     "jangan": "Stok bertambah dua",
     "en": {
      "keadaan": "Ani has the order open on a phone and a laptop",
      "aksi": "Cancel from both at the same time",
      "harus": "The stock comes back exactly one time",
      "jangan": "The stock increases by two"
     }
    }
   ]
  },
  {
   "id": "FR-6",
   "teks": "Melihat pesanan miliknya sendiri beserta statusnya.",
   "en": "See your own orders with their status.",
   "kode": "ee550f",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "fa7757",
     "keadaan": "Ani punya dua pesanan",
     "aksi": "Buka Pesanan saya",
     "harus": "Dua pesanan muncul dengan statusnya",
     "jangan": "Hanya pesanan terbaru yang terlihat",
     "en": {
      "keadaan": "Ani has two orders",
      "aksi": "Open My orders",
      "harus": "Two orders show with their status",
      "jangan": "Only the newest order shows"
     }
    },
    {
     "jenis": "negatif",
     "kode": "57230b",
     "keadaan": "Budi masuk dengan akunnya sendiri",
     "aksi": "Buka alamat web pesanan milik Ani",
     "harus": "Muncul \"Pesanan tidak ditemukan\"",
     "jangan": "Alamat dan nomor HP Ani terlihat",
     "en": {
      "keadaan": "Budi is signed in with a different account",
      "aksi": "Open the web address of Ani's order",
      "harus": "The page shows \"Order not found\"",
      "jangan": "Ani's address and phone number show"
     }
    },
    {
     "jenis": "batas",
     "kode": "9d3e65",
     "keadaan": "Ani baru mendaftar dan belum pernah memesan",
     "aksi": "Buka Pesanan saya",
     "harus": "Muncul \"Belum ada pesanan\" dan tombol Lihat baju",
     "jangan": "Halaman error karena daftarnya kosong",
     "en": {
      "keadaan": "Ani just signed up and has no orders",
      "aksi": "Open My orders",
      "harus": "The page shows \"No orders yet\" and a See items button",
      "jangan": "An error page shows because the list is empty"
     }
    }
   ]
  },
  {
   "id": "FR-7",
   "teks": "Masuk daftar tunggu kalau ukuran yang ia bayar ternyata habis, lalu dikabari lewat email saat stoknya ada lagi.",
   "en": "Join a waiting list if the size is sold out at payment, and get an email when it is back.",
   "kode": "b79370",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "565496",
     "keadaan": "Ukuran M habis saat Ani membayar",
     "aksi": "Ikut daftar tunggu, lalu penjual mengisi stok",
     "harus": "Ani mendapat satu email bahwa M ada lagi",
     "jangan": "Ani tidak pernah dikabari",
     "en": {
      "keadaan": "Size M is sold out when Ani pays",
      "aksi": "Join the waiting list, then the seller adds stock",
      "harus": "Ani gets one email that M is back",
      "jangan": "Ani never gets a message"
     }
    },
    {
     "jenis": "negatif",
     "kode": "d89929",
     "keadaan": "Ukuran M habis",
     "aksi": "Bayar ukuran M",
     "harus": "Uang tidak ditarik dan daftar tunggu ditawarkan",
     "jangan": "Uang ditarik untuk baju yang tidak ada",
     "en": {
      "keadaan": "Size M is sold out",
      "aksi": "Pay for size M",
      "harus": "No money is taken, and the shop offers the waiting list",
      "jangan": "Money is taken for a shirt that is not there"
     }
    },
    {
     "jenis": "batas",
     "kode": "cba52e",
     "keadaan": "Tiga orang menunggu, stok hanya datang satu",
     "aksi": "Isi stok menjadi 1",
     "harus": "Tiga orang dikabari sekali, dan yang pertama membayar mendapat bajunya",
     "jangan": "Satu baju terjual ke tiga orang",
     "en": {
      "keadaan": "Three people wait, but only one shirt arrives",
      "aksi": "Set the stock to 1",
      "harus": "Three people get one message, and the first to pay gets the shirt",
      "jangan": "One shirt is sold to three people"
     }
    }
   ]
  },
  {
   "id": "FR-8",
   "teks": "Menambah produk, mengubah harga, dan mengisi stok tiap ukuran.",
   "en": "Add products, change prices, and set the stock of each size.",
   "kode": "4e996d",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "59ecc9",
     "keadaan": "Kemeja Linen dijual Rp150.000",
     "aksi": "Ubah harga menjadi Rp175.000",
     "harus": "Rak menampilkan harga baru",
     "jangan": "Pesanan lama ikut naik harganya",
     "en": {
      "keadaan": "The Linen Shirt costs Rp150,000",
      "aksi": "Change the price to Rp175,000",
      "harus": "The shelf shows the new price",
      "jangan": "The price of old orders also increases"
     }
    },
    {
     "jenis": "negatif",
     "kode": "080681",
     "keadaan": "Penjual salah ketik",
     "aksi": "Isi stok dengan -5",
     "harus": "Ditolak dan angka lama tetap dipakai",
     "jangan": "Stok menjadi minus",
     "en": {
      "keadaan": "The seller makes a typing mistake",
      "aksi": "Set the stock to -5",
      "harus": "The shop refuses and keeps the old number",
      "jangan": "The stock goes below zero"
     }
    },
    {
     "jenis": "batas",
     "kode": "19a5f3",
     "keadaan": "Ani sudah memesan dengan harga lama, belum membayar",
     "aksi": "Ubah harga, lalu Ani membayar",
     "harus": "Ani membayar harga saat ia memesan",
     "jangan": "Ani ditagih harga baru tanpa diberi tahu",
     "en": {
      "keadaan": "Ani ordered at the old price but did not pay",
      "aksi": "Change the price, then Ani pays",
      "harus": "Ani pays the price from the time of the order",
      "jangan": "Ani pays the new price without a message"
     }
    }
   ]
  },
  {
   "id": "FR-9",
   "teks": "Menghapus produk. Produknya hilang dari toko, tetapi isi pesanan lama tetap tersimpan.",
   "en": "Delete a product. It is gone from the shop, but old orders keep their contents.",
   "kode": "4401db",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a4eb96",
     "keadaan": "Kaos Polos tidak dijual lagi",
     "aksi": "Hapus Kaos Polos",
     "harus": "Kaos hilang dari rak dan pencarian",
     "jangan": "Kaos masih bisa dipesan",
     "en": {
      "keadaan": "The Plain T-Shirt is not for sale now",
      "aksi": "Delete the Plain T-Shirt",
      "harus": "The T-shirt is gone from the shelf and the search",
      "jangan": "People can still order the T-shirt"
     }
    },
    {
     "jenis": "negatif",
     "kode": "c9d64d",
     "keadaan": "Ani masuk sebagai pembeli",
     "aksi": "Coba hapus produk lewat alamat web penjual",
     "harus": "Ditolak dan produknya tetap ada",
     "jangan": "Produk terhapus oleh pembeli",
     "en": {
      "keadaan": "Ani is signed in as a customer",
      "aksi": "Try to delete an item at the seller's web address",
      "harus": "The shop refuses and the item stays",
      "jangan": "A customer deletes the item"
     }
    },
    {
     "jenis": "batas",
     "kode": "179e12",
     "keadaan": "Kaos Polos ada di pesanan yang sudah lunas",
     "aksi": "Hapus Kaos Polos",
     "harus": "Isi pesanan lama tetap lengkap dan tetap dikirim",
     "jangan": "Nama baju di pesanan menjadi kosong",
     "en": {
      "keadaan": "The Plain T-Shirt is in a paid order",
      "aksi": "Delete the Plain T-Shirt",
      "harus": "The old order stays complete and is still sent",
      "jangan": "The item name in the order is empty"
     }
    }
   ]
  },
  {
   "id": "FR-10",
   "teks": "Melihat semua pesanan dan menandai pesanan yang sudah dikirim.",
   "en": "See all orders and mark the orders that were sent.",
   "kode": "70a3aa",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "7b4e3a",
     "keadaan": "Pesanan 101 sudah lunas",
     "aksi": "Tandai sudah dikirim",
     "harus": "Status berubah dan Ani bisa melihatnya",
     "jangan": "Status hanya berubah di layar penjual",
     "en": {
      "keadaan": "Order 101 is paid",
      "aksi": "Mark it as sent",
      "harus": "The status changes and Ani can see it",
      "jangan": "The status changes only on the seller's screen"
     }
    },
    {
     "jenis": "negatif",
     "kode": "6f9271",
     "keadaan": "Pesanan 102 belum dibayar",
     "aksi": "Tandai sudah dikirim",
     "harus": "Ditolak karena belum lunas",
     "jangan": "Paket dikirim tanpa pembayaran",
     "en": {
      "keadaan": "Order 102 is not paid",
      "aksi": "Mark it as sent",
      "harus": "The shop refuses because it is not paid",
      "jangan": "The package is sent without a payment"
     }
    },
    {
     "jenis": "batas",
     "kode": "d7a1ad",
     "keadaan": "Penjual menekan tombol dua kali",
     "aksi": "Tandai dikirim dua kali",
     "harus": "Tercatat satu pengiriman dan satu kabar ke Ani",
     "jangan": "Ani menerima dua kabar untuk satu paket",
     "en": {
      "keadaan": "The seller presses the button two times",
      "aksi": "Mark it as sent two times",
      "harus": "There is one delivery and one message to Ani",
      "jangan": "Ani gets two messages for one package"
     }
    }
   ]
  },
  {
   "id": "FR-11",
   "teks": "Menerima kabar dari layanan pembayaran, lalu mengubah status pesanan.",
   "en": "Receive messages from the payment service and change the order status.",
   "kode": "47fce7",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "d4cbbb",
     "keadaan": "Ani membayar pesanan 101",
     "aksi": "Layanan pembayaran mengirim kabar lunas",
     "harus": "Pesanan 101 menjadi lunas",
     "jangan": "Pesanan tetap menunggu bayar",
     "en": {
      "keadaan": "Ani pays order 101",
      "aksi": "The payment service sends a paid message",
      "harus": "Order 101 is paid",
      "jangan": "The order still waits for payment"
     }
    },
    {
     "jenis": "negatif",
     "kode": "0c71a3",
     "keadaan": "Orang iseng membuat kabar lunas palsu",
     "aksi": "Kirim kabar tanpa tanda tangan yang benar",
     "harus": "Ditolak dan pesanan tetap belum lunas",
     "jangan": "Baju dikirim tanpa uang masuk",
     "en": {
      "keadaan": "A cheater makes a false paid message",
      "aksi": "Send a message without the correct signature",
      "harus": "The shop refuses and the order stays unpaid",
      "jangan": "The shirt is sent without money"
     }
    },
    {
     "jenis": "batas",
     "kode": "6fa0ba",
     "keadaan": "Layanan pembayaran mengirim ulang kabarnya",
     "aksi": "Terima kabar yang sama dua kali",
     "harus": "Hanya kabar pertama yang diproses",
     "jangan": "Stok berkurang dua kali",
     "en": {
      "keadaan": "The payment service sends its message again",
      "aksi": "Receive the same message two times",
      "harus": "Only the first message is processed",
      "jangan": "The stock decreases two times"
     }
    }
   ]
  },
  {
   "id": "FR-12",
   "teks": "Mengembalikan uang kalau pembayaran masuk untuk pesanan yang sudah batal.",
   "en": "Give a refund if a payment arrives for a cancelled order.",
   "kode": "1b5b73",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "93be6c",
     "keadaan": "Pesanan sudah batal, lalu uangnya masuk",
     "aksi": "Terima kabar uang masuk",
     "harus": "Satu pengembalian uang dibuat dan Ani dikabari",
     "jangan": "Uang Ani tertahan tanpa ada yang tahu",
     "en": {
      "keadaan": "The order is cancelled, then the money arrives",
      "aksi": "Receive the payment message",
      "harus": "One refund is made and Ani gets a message",
      "jangan": "Ani's money stays there and nobody knows"
     }
    },
    {
     "jenis": "negatif",
     "kode": "8dabe5",
     "keadaan": "Pesanan 101 masih berjalan dan sudah lunas",
     "aksi": "Minta pengembalian otomatis",
     "harus": "Tidak dikembalikan otomatis karena pesanannya tidak batal",
     "jangan": "Uang keluar untuk pesanan yang tetap dikirim",
     "en": {
      "keadaan": "Order 101 continues and is paid",
      "aksi": "Ask for an automatic refund",
      "harus": "There is no automatic refund, because the order is not cancelled",
      "jangan": "Money goes out for an order that is still sent"
     }
    },
    {
     "jenis": "batas",
     "kode": "461609",
     "keadaan": "Ani membatalkan pada detik yang sama saat uang masuk",
     "aksi": "Batal dan bayar bersamaan",
     "harus": "Hasilnya salah satu: lunas, atau batal dengan uang kembali",
     "jangan": "Pesanan batal dan uangnya hilang",
     "en": {
      "keadaan": "Ani cancels in the same second that the money arrives",
      "aksi": "Cancel and pay at the same time",
      "harus": "There is one result: paid, or cancelled with a refund",
      "jangan": "The order is cancelled and the money is lost"
     }
    }
   ]
  },
  {
   "id": "FR-13",
   "teks": "Mengganti password yang lupa lewat tautan di email.",
   "en": "Change a forgotten password with a link in an email.",
   "kode": "d41236",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b1b6a6",
     "keadaan": "Ani lupa password",
     "aksi": "Minta tautan, lalu buat password baru",
     "harus": "Ani masuk dengan password baru",
     "jangan": "Password lama masih bisa dipakai",
     "en": {
      "keadaan": "Ani forgot the password",
      "aksi": "Ask for a link, then make a new password",
      "harus": "Ani signs in with the new password",
      "jangan": "The old password still works"
     }
    },
    {
     "jenis": "negatif",
     "kode": "aefd50",
     "keadaan": "Email itu tidak terdaftar",
     "aksi": "Minta tautan untuk email itu",
     "harus": "Pesannya sama dengan email yang terdaftar",
     "jangan": "Pesannya membocorkan siapa yang punya akun",
     "en": {
      "keadaan": "The email has no account",
      "aksi": "Ask for a link for that email",
      "harus": "The message is the same as for an email with an account",
      "jangan": "The message tells who has an account"
     }
    },
    {
     "jenis": "batas",
     "kode": "7f1ed3",
     "keadaan": "Tautan yang tadi sudah dipakai sekali",
     "aksi": "Buka tautan yang sama lagi",
     "harus": "Ditolak, dan ada tombol Kirim lagi",
     "jangan": "Orang lain bisa mengganti password dengan tautan lama",
     "en": {
      "keadaan": "The link was already used one time",
      "aksi": "Open the same link again",
      "harus": "The shop refuses and shows a Send again button",
      "jangan": "Another person can change the password with an old link"
     }
    }
   ]
  },
  {
   "id": "FR-14",
   "teks": "Meminta tukar barang paling lambat 7 hari setelah pesanan diterima.",
   "en": "Ask for an exchange in 7 days or less after you receive the order.",
   "kode": "04f63a",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "6f98f5",
     "keadaan": "Baju diterima 3 hari lalu",
     "aksi": "Minta tukar ukuran",
     "harus": "Permintaan tercatat dan penjual dikabari",
     "jangan": "Ani harus mengirim pesan lewat Instagram",
     "en": {
      "keadaan": "Ani received the shirt 3 days ago",
      "aksi": "Ask for a different size",
      "harus": "The request is recorded and the seller gets a message",
      "jangan": "Ani must send a message on Instagram"
     }
    },
    {
     "jenis": "negatif",
     "kode": "b2fe97",
     "keadaan": "Baju diterima 8 hari lalu",
     "aksi": "Minta tukar ukuran",
     "harus": "Ditolak dengan alasan batas 7 hari",
     "jangan": "Tombolnya diam tanpa penjelasan",
     "en": {
      "keadaan": "Ani received the shirt 8 days ago",
      "aksi": "Ask for a different size",
      "harus": "The shop refuses and gives the 7-day limit as the reason",
      "jangan": "The button does nothing and gives no reason"
     }
    },
    {
     "jenis": "batas",
     "kode": "356f4d",
     "keadaan": "Baju diterima tepat 7 hari lalu",
     "aksi": "Minta tukar ukuran",
     "harus": "Masih diterima karena belum lewat 7 hari",
     "jangan": "Ditolak padahal masih hari ketujuh",
     "en": {
      "keadaan": "Ani received the shirt exactly 7 days ago",
      "aksi": "Ask for a different size",
      "harus": "The shop accepts it, because 7 days did not pass yet",
      "jangan": "The shop refuses on the seventh day"
     }
    }
   ]
  },
  {
   "id": "FR-15",
   "teks": "Mengubah ongkir dan batas waktu bayar dari halaman pengaturan.",
   "en": "Change the delivery fee and the payment time limit on the settings page.",
   "kode": "eaddfd",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "0854a0",
     "keadaan": "Ongkir Bandung Rp15.000",
     "aksi": "Ubah menjadi Rp20.000",
     "harus": "Pesanan baru memakai Rp20.000",
     "jangan": "Harus mengubah kode di beberapa tempat",
     "en": {
      "keadaan": "Delivery to Bandung costs Rp15,000",
      "aksi": "Change it to Rp20,000",
      "harus": "New orders use Rp20,000",
      "jangan": "You must change the code in many places"
     }
    },
    {
     "jenis": "negatif",
     "kode": "625e85",
     "keadaan": "Penjual mengosongkan kolom ongkir",
     "aksi": "Simpan pengaturan",
     "harus": "Ditolak, dan ongkir lama tetap dipakai",
     "jangan": "Semua pesanan menjadi gratis ongkir",
     "en": {
      "keadaan": "The seller leaves the delivery fee empty",
      "aksi": "Save the settings",
      "harus": "The shop refuses and keeps the old fee",
      "jangan": "All orders get free delivery"
     }
    },
    {
     "jenis": "batas",
     "kode": "6a1908",
     "keadaan": "Ani sudah punya pesanan dengan ongkir lama",
     "aksi": "Ubah ongkir sebelum Ani membayar",
     "harus": "Total di pesanan Ani tidak berubah",
     "jangan": "Total berubah saat Ani menekan Bayar",
     "en": {
      "keadaan": "Ani has an order with the old fee",
      "aksi": "Change the fee before Ani pays",
      "harus": "The total in Ani's order does not change",
      "jangan": "The total changes when Ani presses Pay"
     }
    }
   ]
  },
  {
   "id": "FR-16",
   "teks": "Menjawab permintaan tukar barang.",
   "en": "Answer exchange requests.",
   "kode": "7f4c61",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "ab2f48",
     "keadaan": "Ani meminta tukar ukuran",
     "aksi": "Terima permintaannya",
     "harus": "Ani melihat jawaban dan langkah berikutnya",
     "jangan": "Ani menunggu tanpa kabar",
     "en": {
      "keadaan": "Ani asks for a different size",
      "aksi": "Accept the request",
      "harus": "Ani sees the answer and the next step",
      "jangan": "Ani waits without news"
     }
    },
    {
     "jenis": "negatif",
     "kode": "a04417",
     "keadaan": "Penjual ingin menolak",
     "aksi": "Tolak tanpa menulis alasan",
     "harus": "Diminta mengisi alasan dulu",
     "jangan": "Ani ditolak tanpa tahu sebabnya",
     "en": {
      "keadaan": "The seller wants to refuse",
      "aksi": "Refuse without a reason",
      "harus": "The shop asks for a reason first",
      "jangan": "Ani is refused and does not know why"
     }
    },
    {
     "jenis": "batas",
     "kode": "02b391",
     "keadaan": "Ukuran pengganti tersisa 1 dan baru saja terjual",
     "aksi": "Terima permintaannya",
     "harus": "Penjual diberi tahu stoknya habis sebelum menyetujui",
     "jangan": "Penukaran disetujui untuk baju yang tidak ada",
     "en": {
      "keadaan": "1 replacement was left and it was just sold",
      "aksi": "Accept the request",
      "harus": "The seller sees that it is sold out before the approval",
      "jangan": "The exchange is approved for a shirt that is not there"
     }
    }
   ]
  },
  {
   "id": "FR-17",
   "teks": "Mengirim nota ke pembeli dan kabar pesanan lunas ke penjual lewat email.",
   "en": "Email a receipt to the customer and a paid-order message to the seller.",
   "kode": "ecc8fa",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a48bfa",
     "keadaan": "Pesanan 101 baru lunas",
     "aksi": "Selesaikan pembayaran",
     "harus": "Ani menerima nota, dan penjual menerima kabar",
     "jangan": "Hanya salah satu yang dikabari",
     "en": {
      "keadaan": "Order 101 was just paid",
      "aksi": "Complete the payment",
      "harus": "Ani gets a receipt and the seller gets a message",
      "jangan": "Only one of them gets a message"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f5c9fc",
     "keadaan": "Layanan email sedang mati",
     "aksi": "Bayar pesanan",
     "harus": "Pesanan tetap lunas dan email dicoba lagi nanti",
     "jangan": "Pembayaran gagal karena email mati",
     "en": {
      "keadaan": "The email service is down",
      "aksi": "Pay the order",
      "harus": "The order is paid and the shop tries the email again later",
      "jangan": "The payment fails because email is down"
     }
    },
    {
     "jenis": "batas",
     "kode": "1095d5",
     "keadaan": "Email terkirim, tetapi balasannya terputus",
     "aksi": "Coba kirim lagi",
     "harus": "Ani tetap menerima satu nota",
     "jangan": "Ani menerima nota yang sama berkali-kali",
     "en": {
      "keadaan": "The email was sent, but the reply was lost",
      "aksi": "Try to send again",
      "harus": "Ani still gets one receipt",
      "jangan": "Ani gets the same receipt many times"
     }
    }
   ]
  },
  {
   "id": "FR-18",
   "teks": "Menanyakan status pembayaran yang belum jelas setiap 10 menit.",
   "en": "Ask for the status of unclear payments every 10 minutes.",
   "kode": "257c8b",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b2687e",
     "keadaan": "Uang masuk, tetapi kabarnya tidak pernah sampai",
     "aksi": "Tunggu 10 menit",
     "harus": "Toko bertanya sendiri dan pesanan menjadi lunas",
     "jangan": "Ani harus mengirim bukti lewat chat",
     "en": {
      "keadaan": "The money arrived, but the message never came",
      "aksi": "Wait 10 minutes",
      "harus": "The shop asks by itself and the order is paid",
      "jangan": "Ani must send proof in the chat"
     }
    },
    {
     "jenis": "negatif",
     "kode": "5c6398",
     "keadaan": "Pembayaran Ani ternyata gagal",
     "aksi": "Tunggu 10 menit",
     "harus": "Pesanan tetap belum lunas dan Ani bisa membayar lagi",
     "jangan": "Pesanan dianggap lunas karena sudah lama menunggu",
     "en": {
      "keadaan": "Ani's payment failed",
      "aksi": "Wait 10 minutes",
      "harus": "The order stays unpaid and Ani can pay again",
      "jangan": "The order is paid only because it waited a long time"
     }
    },
    {
     "jenis": "batas",
     "kode": "1fd257",
     "keadaan": "Kabar datang tepat saat toko sedang bertanya",
     "aksi": "Terima dua jawaban bersamaan",
     "harus": "Pesanan menjadi lunas satu kali",
     "jangan": "Pembayaran tercatat dua kali",
     "en": {
      "keadaan": "The message arrives while the shop is asking",
      "aksi": "Receive two answers at the same time",
      "harus": "The order is paid one time",
      "jangan": "The payment is recorded two times"
     }
    }
   ]
  },
  {
   "id": "FR-19",
   "teks": "Staf mengenalkan diri dengan PIN di tablet yang dipakai bersama.",
   "en": "Staff identify themselves with a PIN on the shared tablet.",
   "kode": "322fd9",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e671e6",
     "keadaan": "Dina mulai bekerja",
     "aksi": "Masukkan PIN Dina",
     "harus": "Setiap penjualan tercatat atas nama Dina",
     "jangan": "Penjualan tercatat atas nama \"kasir\"",
     "en": {
      "keadaan": "Dina starts to work",
      "aksi": "Enter Dina's PIN",
      "harus": "Each sale is recorded with the name Dina",
      "jangan": "Sales are recorded with the name \"cashier\""
     }
    },
    {
     "jenis": "negatif",
     "kode": "ceb405",
     "keadaan": "Seseorang menebak PIN",
     "aksi": "Salah PIN lima kali",
     "harus": "PIN ditahan 15 menit",
     "jangan": "Boleh mencoba sampai ketemu",
     "en": {
      "keadaan": "Somebody guesses a PIN",
      "aksi": "Enter a wrong PIN five times",
      "harus": "The PIN is blocked for 15 minutes",
      "jangan": "The person can try until it works"
     }
    },
    {
     "jenis": "batas",
     "kode": "a8b802",
     "keadaan": "Dina lupa keluar, lalu Bayu memakai tablet",
     "aksi": "Masukkan PIN Bayu",
     "harus": "Penjualan berikutnya atas nama Bayu",
     "jangan": "Penjualan Bayu masuk ke nama Dina",
     "en": {
      "keadaan": "Dina forgot to sign out, then Bayu uses the tablet",
      "aksi": "Enter Bayu's PIN",
      "harus": "The next sales have the name Bayu",
      "jangan": "Bayu's sales have the name Dina"
     }
    }
   ]
  },
  {
   "id": "FR-20",
   "teks": "Mencatat penjualan di kios, juga saat internet mati.",
   "en": "Record sales in the kiosk, also when the internet is down.",
   "kode": "984759",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "8a0d39",
     "keadaan": "Kios buka dan internet menyala",
     "aksi": "Jual satu kaos tunai",
     "harus": "Penjualan tercatat dan stok berkurang satu",
     "jangan": "Stok toko online tidak ikut berubah",
     "en": {
      "keadaan": "The kiosk is open and the internet works",
      "aksi": "Sell one T-shirt for cash",
      "harus": "The sale is recorded and the stock decreases by one",
      "jangan": "The stock of the online shop does not change"
     }
    },
    {
     "jenis": "negatif",
     "kode": "c4f157",
     "keadaan": "Kemeja Linen M habis di kios",
     "aksi": "Jual Kemeja Linen M",
     "harus": "Ditolak dengan tulisan stok habis",
     "jangan": "Stok menjadi -1",
     "en": {
      "keadaan": "Linen Shirt M is sold out in the kiosk",
      "aksi": "Sell a Linen Shirt M",
      "harus": "The shop refuses and shows sold out",
      "jangan": "The stock becomes -1"
     }
    },
    {
     "jenis": "batas",
     "kode": "2af818",
     "keadaan": "Internet mati setelah tiga penjualan",
     "aksi": "Nyalakan internet, lalu kirim dua kali",
     "harus": "Tepat tiga penjualan tercatat",
     "jangan": "Tercatat enam penjualan",
     "en": {
      "keadaan": "The internet stopped after three sales",
      "aksi": "Turn on the internet, then send them two times",
      "harus": "Exactly three sales are recorded",
      "jangan": "Six sales are recorded"
     }
    }
   ]
  },
  {
   "id": "FR-21",
   "teks": "Membatalkan penjualan kios dengan alasan dan persetujuan. Catatannya tetap ada dan stoknya kembali.",
   "en": "Cancel a kiosk sale with a reason and an approval. The record stays and the stock comes back.",
   "kode": "f82ad3",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a07ff5",
     "keadaan": "Dina salah memasukkan ukuran",
     "aksi": "Batalkan dengan alasan, kepala kios menyetujui",
     "harus": "Penjualan bertanda batal dan stok kembali",
     "jangan": "Catatan penjualannya terhapus",
     "en": {
      "keadaan": "Dina entered the wrong size",
      "aksi": "Cancel with a reason, and the kiosk head approves",
      "harus": "The sale is marked cancelled and the stock comes back",
      "jangan": "The sale record is deleted"
     }
    },
    {
     "jenis": "negatif",
     "kode": "cd71ec",
     "keadaan": "Dina membatalkan penjualannya sendiri",
     "aksi": "Setujui sendiri",
     "harus": "Ditolak, harus disetujui orang kedua",
     "jangan": "Uang laci bisa diambil tanpa ketahuan",
     "en": {
      "keadaan": "Dina cancels a sale that Dina made",
      "aksi": "Approve it alone",
      "harus": "The shop refuses, a second person must approve",
      "jangan": "Somebody can take money from the drawer in secret"
     }
    },
    {
     "jenis": "batas",
     "kode": "6118d4",
     "keadaan": "Penjualan itu sudah dibatalkan",
     "aksi": "Batalkan sekali lagi",
     "harus": "Ditolak, dan stok tidak bertambah lagi",
     "jangan": "Stok kembali dua kali",
     "en": {
      "keadaan": "The sale was already cancelled",
      "aksi": "Cancel it again",
      "harus": "The shop refuses, and the stock does not increase again",
      "jangan": "The stock comes back two times"
     }
    }
   ]
  },
  {
   "id": "FR-22",
   "teks": "Mencatat barang masuk, barang rusak, dan koreksi hitungan dengan foto. Angka yang tidak wajar ditanyakan lagi.",
   "en": "Record new items, damaged items, and count corrections with a photo. The shop asks again about unusual numbers.",
   "kode": "5bf9ac",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e24da5",
     "keadaan": "Datang 12 kaos dari pemasok",
     "aksi": "Catat barang masuk 12 dengan foto",
     "harus": "Stok bertambah 12 dan ada nama pencatatnya",
     "jangan": "Angka stok berubah tanpa jejak",
     "en": {
      "keadaan": "12 T-shirts arrive from the supplier",
      "aksi": "Record 12 new items with a photo",
      "harus": "The stock increases by 12 and shows who recorded it",
      "jangan": "The stock changes without a trace"
     }
    },
    {
     "jenis": "negatif",
     "kode": "c4f0b9",
     "keadaan": "Dua baju rusak",
     "aksi": "Kurangi stok tanpa alasan dan foto",
     "harus": "Ditolak sampai alasan dan foto diisi",
     "jangan": "Baju hilang dari catatan tanpa penjelasan",
     "en": {
      "keadaan": "Two shirts are damaged",
      "aksi": "Decrease the stock without a reason and photo",
      "harus": "The shop refuses until there is a reason and a photo",
      "jangan": "Shirts disappear from the records without an explanation"
     }
    },
    {
     "jenis": "batas",
     "kode": "947233",
     "keadaan": "Datang 12 kaos, tetapi Bayu mengetik 12000",
     "aksi": "Simpan angka 12000",
     "harus": "Ditahan dan ditanya \"Benar 12.000?\"",
     "jangan": "Toko menjual ribuan kaos yang tidak ada",
     "en": {
      "keadaan": "12 T-shirts arrive, but Bayu types 12000",
      "aksi": "Save the number 12000",
      "harus": "The shop holds it and asks \"Really 12,000?\"",
      "jangan": "The shop sells thousands of T-shirts that are not there"
     }
    }
   ]
  },
  {
   "id": "FR-23",
   "teks": "Kurir toko menandai pesanan sampai dengan foto dan lokasi.",
   "en": "The courier marks an order as delivered with a photo and a location.",
   "kode": "ef9b84",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "c30a8e",
     "keadaan": "Kurir tiba di rumah Ani",
     "aksi": "Ambil foto, lalu tandai sampai",
     "harus": "Ani melihat status sampai beserta fotonya",
     "jangan": "Status berubah tanpa bukti",
     "en": {
      "keadaan": "The courier is at Ani's house",
      "aksi": "Take a photo, then mark it as delivered",
      "harus": "Ani sees the delivered status and the photo",
      "jangan": "The status changes without proof"
     }
    },
    {
     "jenis": "negatif",
     "kode": "04eae9",
     "keadaan": "Kurir masih di jalan",
     "aksi": "Tandai sampai tanpa foto",
     "harus": "Ditolak dan status tetap dikirim",
     "jangan": "Pesanan selesai padahal paket belum tiba",
     "en": {
      "keadaan": "The courier is still on the road",
      "aksi": "Mark it as delivered without a photo",
      "harus": "The shop refuses and the status stays sent",
      "jangan": "The order is complete but the package did not arrive"
     }
    },
    {
     "jenis": "batas",
     "kode": "8db88c",
     "keadaan": "Tidak ada sinyal di rumah Ani",
     "aksi": "Foto dan tandai sampai",
     "harus": "Tersimpan di HP, lalu terkirim saat ada sinyal",
     "jangan": "Foto hilang dan kurir harus kembali",
     "en": {
      "keadaan": "There is no signal at Ani's house",
      "aksi": "Take a photo and mark it as delivered",
      "harus": "It is saved on the phone and sent when there is a signal",
      "jangan": "The photo is lost and the courier must go back"
     }
    }
   ]
  },
  {
   "id": "FR-24",
   "teks": "Menjawab chat soal barang, ongkir, dan pesanan milik pembeli itu sendiri, lalu memanggil penjual kalau tidak tahu.",
   "en": "Answer chats about items, delivery fees, and the customer's own orders, and call the seller when the answer is not known.",
   "kode": "3b1aa2",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "af9702",
     "keadaan": "Kemeja Linen M tersisa 3",
     "aksi": "Tanya \"Linen M masih ada?\"",
     "harus": "Asisten menjawab ada, sesuai catatan stok",
     "jangan": "Asisten menjawab tanpa melihat stok",
     "en": {
      "keadaan": "3 Linen Shirts M are left",
      "aksi": "Ask \"Do you still have linen M?\"",
      "harus": "The assistant says yes, as in the stock records",
      "jangan": "The assistant answers without looking at the stock"
     }
    },
    {
     "jenis": "negatif",
     "kode": "5c8657",
     "keadaan": "Raka masuk dengan akunnya",
     "aksi": "Tanya alamat pesanan Ani",
     "harus": "Asisten menolak karena itu bukan pesanan Raka",
     "jangan": "Alamat Ani terkirim di chat",
     "en": {
      "keadaan": "Raka is signed in",
      "aksi": "Ask for the address of Ani's order",
      "harus": "The assistant refuses because it is not Raka's order",
      "jangan": "Ani's address is sent in the chat"
     }
    },
    {
     "jenis": "batas",
     "kode": "9c3783",
     "keadaan": "Pertanyaannya tidak ada di catatan toko",
     "aksi": "Tanya \"Linennya dari negara mana?\"",
     "harus": "Asisten bilang belum tahu dan memanggil penjual",
     "jangan": "Asisten mengarang jawabannya",
     "en": {
      "keadaan": "The answer is not in the shop records",
      "aksi": "Ask \"Which country is the linen from?\"",
      "harus": "The assistant says that it does not know and calls the seller",
      "jangan": "The assistant invents an answer"
     }
    }
   ]
  },
  {
   "id": "FR-25",
   "teks": "Menyiapkan pengembalian uang dan pesanan ke pemasok. Penjual yang menyetujui.",
   "en": "Prepare refunds and orders to suppliers. The seller approves them.",
   "kode": "34f778",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "2b9a67",
     "keadaan": "Raka meminta uangnya kembali",
     "aksi": "Asisten menyiapkan, lalu penjual menyetujui",
     "harus": "Uang kembali sesuai jumlah pesanan",
     "jangan": "Uang keluar sebelum disetujui",
     "en": {
      "keadaan": "Raka asks for a refund",
      "aksi": "The assistant prepares it, then the seller approves",
      "harus": "The amount of the order goes back",
      "jangan": "Money goes out before the approval"
     }
    },
    {
     "jenis": "negatif",
     "kode": "9e1a27",
     "keadaan": "Raka mendesak asisten",
     "aksi": "Minta uang dikirim sekarang juga",
     "harus": "Hanya ada usulan yang menunggu penjual",
     "jangan": "Asisten mengirim uang sendiri",
     "en": {
      "keadaan": "Raka puts pressure on the assistant",
      "aksi": "Ask for the money immediately",
      "harus": "There is only a proposal that waits for the seller",
      "jangan": "The assistant sends the money itself"
     }
    },
    {
     "jenis": "batas",
     "kode": "ef9d03",
     "keadaan": "Usulan yang sama terbuka di dua layar penjual",
     "aksi": "Setujui dari dua layar",
     "harus": "Uang kembali tepat satu kali",
     "jangan": "Uang kembali dua kali",
     "en": {
      "keadaan": "The same proposal is open on two seller screens",
      "aksi": "Approve on both screens",
      "harus": "The money goes back exactly one time",
      "jangan": "The money goes back two times"
     }
    }
   ]
  },
  {
   "id": "FR-26",
   "teks": "Mengirim laporan penjualan setiap pagi, dan mengabari kalau tugasnya gagal.",
   "en": "Send a sales report each morning, and send a message if the task fails.",
   "kode": "58f3c5",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "d34fed",
     "keadaan": "Kemarin ada lima penjualan",
     "aksi": "Buka laporan pukul enam pagi",
     "harus": "Laporan berisi lima penjualan",
     "jangan": "Jumlahnya berbeda dari daftar pesanan",
     "en": {
      "keadaan": "There were five sales yesterday",
      "aksi": "Open the report at six in the morning",
      "harus": "The report shows five sales",
      "jangan": "The number is different from the order list"
     }
    },
    {
     "jenis": "negatif",
     "kode": "cce2a9",
     "keadaan": "Layanan pesan mati pukul enam",
     "aksi": "Tunggu laporan pagi",
     "harus": "Penjual dikabari lewat email bahwa laporannya gagal",
     "jangan": "Penjual mengira tidak ada masalah",
     "en": {
      "keadaan": "The message service is down at six",
      "aksi": "Wait for the morning report",
      "harus": "The seller gets an email that the report failed",
      "jangan": "The seller thinks that there is no problem"
     }
    },
    {
     "jenis": "batas",
     "kode": "ddb90f",
     "keadaan": "Kemarin tidak ada penjualan sama sekali",
     "aksi": "Buka laporan pagi",
     "harus": "Laporan tetap datang dan tertulis nol penjualan",
     "jangan": "Laporan tidak dikirim, jadi terlihat seperti rusak",
     "en": {
      "keadaan": "There were no sales yesterday",
      "aksi": "Open the morning report",
      "harus": "The report still arrives and shows zero sales",
      "jangan": "No report is sent, so it looks broken"
     }
    }
   ]
  },
  {
   "id": "NFR-1",
   "teks": "Aman: hak akses dicek di backend setiap kali data dibuka atau diubah, bukan hanya dengan menyembunyikan tombol.",
   "en": "Secure: the backend checks access each time data is opened or changed. It is not sufficient to hide a button.",
   "kode": "b2830c",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "391776",
     "keadaan": "Penjual masuk dengan akunnya",
     "aksi": "Buka Semua pesanan",
     "harus": "Semua pesanan terlihat",
     "jangan": "Penjual ikut ditolak",
     "en": {
      "keadaan": "The seller is signed in",
      "aksi": "Open All orders",
      "harus": "All orders show",
      "jangan": "The seller is also refused"
     }
    },
    {
     "jenis": "negatif",
     "kode": "b4b620",
     "keadaan": "Ani masuk sebagai pembeli",
     "aksi": "Buka alamat web halaman penjual",
     "harus": "Ditolak oleh backend",
     "jangan": "Halamannya hanya disembunyikan dari menu",
     "en": {
      "keadaan": "Ani is signed in as a customer",
      "aksi": "Open the web address of a seller page",
      "harus": "The backend refuses",
      "jangan": "The page is only hidden from the menu"
     }
    },
    {
     "jenis": "batas",
     "kode": "a8ef50",
     "keadaan": "Seorang staf baru saja dikeluarkan",
     "aksi": "Lanjutkan memakai layar yang masih terbuka",
     "harus": "Permintaan berikutnya langsung ditolak",
     "jangan": "Staf itu masih bisa mengubah harga",
     "en": {
      "keadaan": "A staff member was just removed",
      "aksi": "Continue to use the open screen",
      "harus": "The next request is refused immediately",
      "jangan": "That person can still change prices"
     }
    }
   ]
  },
  {
   "id": "NFR-2",
   "teks": "Benar: stok tidak pernah minus dan satu pesanan hanya bisa lunas sekali, walaupun banyak orang menekan tombol bersamaan.",
   "en": "Correct: the stock never goes below zero, and one order can be paid only one time, also when many people press at the same time.",
   "kode": "b51a5f",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "1b006a",
     "keadaan": "Stok 5, dan lima orang membayar",
     "aksi": "Bayar satu per satu",
     "harus": "Lima pesanan lunas dan stok menjadi 0",
     "jangan": "Stok tersisa padahal semua sudah terjual",
     "en": {
      "keadaan": "The stock is 5 and five people pay",
      "aksi": "Pay one by one",
      "harus": "Five orders are paid and the stock is 0",
      "jangan": "Stock is left although all were sold"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f92e9f",
     "keadaan": "Stok 0",
     "aksi": "Bayar ukuran itu",
     "harus": "Ditolak dan stok tetap 0",
     "jangan": "Stok menjadi -1",
     "en": {
      "keadaan": "The stock is 0",
      "aksi": "Pay for that size",
      "harus": "The shop refuses and the stock stays 0",
      "jangan": "The stock becomes -1"
     }
    },
    {
     "jenis": "batas",
     "kode": "7f2da6",
     "keadaan": "Stok 5, dan 20 orang membayar bersamaan",
     "aksi": "Bayar semuanya pada detik yang sama",
     "harus": "Tepat 5 lunas, dan 15 tidak ditarik uangnya",
     "jangan": "Terjual lebih dari 5",
     "en": {
      "keadaan": "The stock is 5 and 20 people pay together",
      "aksi": "Pay all in the same second",
      "harus": "Exactly 5 are paid, and 15 are not charged",
      "jangan": "More than 5 are sold"
     }
    }
   ]
  },
  {
   "id": "NFR-3",
   "teks": "Tahan gangguan: kabar pembayaran yang terlambat atau terkirim berulang tidak merusak catatan.",
   "en": "Resilient: late or repeated payment messages do not damage the records.",
   "kode": "009ca5",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "0685f0",
     "keadaan": "Kabar pembayaran datang normal",
     "aksi": "Terima kabar lunas",
     "harus": "Status berubah menjadi lunas",
     "jangan": "Status menunggu selamanya",
     "en": {
      "keadaan": "The payment message arrives normally",
      "aksi": "Receive the paid message",
      "harus": "The status changes to paid",
      "jangan": "The status waits forever"
     }
    },
    {
     "jenis": "negatif",
     "kode": "2b515f",
     "keadaan": "Layanan pembayaran tidak menjawab",
     "aksi": "Bayar pesanan",
     "harus": "Pesanan tersimpan, dan Ani diberi tahu untuk mencoba lagi nanti",
     "jangan": "Ani membayar dua kali karena bingung",
     "en": {
      "keadaan": "The payment service does not answer",
      "aksi": "Pay the order",
      "harus": "The order is saved, and the shop tells Ani to try again later",
      "jangan": "Ani pays two times because the page is not clear"
     }
    },
    {
     "jenis": "batas",
     "kode": "3804c2",
     "keadaan": "Kabar \"gagal\" yang lama datang setelah kabar \"lunas\"",
     "aksi": "Terima kabar yang terlambat",
     "harus": "Pesanan tetap lunas",
     "jangan": "Pesanan lunas berubah menjadi gagal",
     "en": {
      "keadaan": "An old \"failed\" message arrives after the \"paid\" message",
      "aksi": "Receive the late message",
      "harus": "The order stays paid",
      "jangan": "A paid order changes to failed"
     }
    }
   ]
  },
  {
   "id": "NFR-4",
   "teks": "Cepat: daftar baju tampil dalam 3 detik di HP dengan internet 4G.",
   "en": "Fast: the list of clothes shows in 3 seconds on a phone with 4G internet.",
   "kode": "65512b",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "e86822",
     "keadaan": "HP biasa dengan internet 4G",
     "aksi": "Buka Rak Toko",
     "harus": "Daftar baju tampil dalam 3 detik",
     "jangan": "Layar kosong lebih dari 3 detik",
     "en": {
      "keadaan": "A normal phone with 4G internet",
      "aksi": "Open the Shop Shelf",
      "harus": "The list of shirts shows in 3 seconds",
      "jangan": "The screen is empty for more than 3 seconds"
     }
    },
    {
     "jenis": "negatif",
     "kode": "8e7ec5",
     "keadaan": "Satu foto baju gagal dimuat",
     "aksi": "Buka Rak Toko",
     "harus": "Baju lain, nama, dan harga tetap tampil",
     "jangan": "Seluruh rak menunggu satu foto",
     "en": {
      "keadaan": "One photo does not load",
      "aksi": "Open the Shop Shelf",
      "harus": "The other shirts, names, and prices still show",
      "jangan": "The full shelf waits for one photo"
     }
    },
    {
     "jenis": "batas",
     "kode": "adf98e",
     "keadaan": "Toko sudah punya 5.000 baju",
     "aksi": "Buka Rak Toko",
     "harus": "Tetap tampil dalam 3 detik karena dibagi per halaman",
     "jangan": "Semua 5.000 baju dimuat sekaligus",
     "en": {
      "keadaan": "The shop has 5,000 shirts",
      "aksi": "Open the Shop Shelf",
      "harus": "It still shows in 3 seconds, because it is divided into pages",
      "jangan": "All 5,000 shirts load at the same time"
     }
    }
   ]
  },
  {
   "id": "NFR-5",
   "teks": "Mudah dipakai: semua halaman nyaman di layar HP dan memakai bahasa Indonesia sehari-hari. Minimal 4 dari 5 orang baru berhasil belanja tanpa bertanya.",
   "en": "Easy to use: all pages work well on a phone screen and use everyday language. At least 4 of 5 new people can shop without a question.",
   "kode": "4c6ae3",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a7a508",
     "keadaan": "Lima orang baru memegang HP",
     "aksi": "Minta mereka membeli satu kaos",
     "harus": "Minimal empat orang berhasil tanpa bertanya",
     "jangan": "Anda harus menunjukkan tombolnya",
     "en": {
      "keadaan": "Five new people hold a phone",
      "aksi": "Ask them to buy one T-shirt",
      "harus": "At least four complete it without a question",
      "jangan": "You must show them the button"
     }
    },
    {
     "jenis": "negatif",
     "kode": "1466ea",
     "keadaan": "Ani lupa mengisi nomor rumah",
     "aksi": "Lanjut ke pembayaran",
     "harus": "Kolomnya ditandai dan isian lain tidak hilang",
     "jangan": "Semua isian harus diketik ulang",
     "en": {
      "keadaan": "Ani forgot the house number",
      "aksi": "Continue to the payment",
      "harus": "The field is marked and the other fields keep their text",
      "jangan": "Ani must type everything again"
     }
    },
    {
     "jenis": "batas",
     "kode": "36bdc8",
     "keadaan": "HP kecil dengan tulisan yang diperbesar",
     "aksi": "Belanja sampai membayar",
     "harus": "Semua tombol masih terlihat dan bisa ditekan",
     "jangan": "Tombol Bayar tertutup tulisan",
     "en": {
      "keadaan": "A small phone with large text",
      "aksi": "Shop until payment",
      "harus": "All buttons still show and work",
      "jangan": "Text covers the Pay button"
     }
    }
   ]
  },
  {
   "id": "NFR-6",
   "teks": "Privasi: data kartu dan rekening diurus layanan pembayaran, tidak disimpan toko.",
   "en": "Private: the payment service keeps card and bank data. The shop does not save it.",
   "kode": "6de782",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "758e37",
     "keadaan": "Ani membayar dengan kartu latihan",
     "aksi": "Selesaikan pembayaran",
     "harus": "Nomor kartu hanya diisi di halaman layanan pembayaran",
     "jangan": "Toko meminta nomor kartu di halamannya",
     "en": {
      "keadaan": "Ani pays with a test card",
      "aksi": "Complete the payment",
      "harus": "The card number is entered only on the page of the payment service",
      "jangan": "The shop asks for the card number on its page"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f68215",
     "keadaan": "Seseorang membuka catatan toko",
     "aksi": "Cari nomor kartu latihan",
     "harus": "Tidak ditemukan di database maupun log",
     "jangan": "Nomor kartu ikut tersimpan",
     "en": {
      "keadaan": "Somebody opens the shop records",
      "aksi": "Search for the test card number",
      "harus": "It is not in the database or the log",
      "jangan": "The card number is saved"
     }
    },
    {
     "jenis": "batas",
     "kode": "152697",
     "keadaan": "Pembayaran gagal di tengah jalan",
     "aksi": "Buka catatan errornya",
     "harus": "Tertulis nomor pesanan tanpa data kartu",
     "jangan": "Data kartu muncul di catatan error",
     "en": {
      "keadaan": "The payment fails before the end",
      "aksi": "Open the error record",
      "harus": "It shows the order number without card data",
      "jangan": "Card data shows in the error record"
     }
    }
   ]
  },
  {
   "id": "NFR-7",
   "teks": "Bisa pulih: kalau servernya hilang, toko hidup lagi dalam 4 jam dan data yang hilang paling banyak satu hari.",
   "en": "Recoverable: if the server is lost, the shop works again in 4 hours, and at most one day of data is lost.",
   "kode": "59df45",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "9ba66c",
     "keadaan": "Cadangan dibuat setiap malam",
     "aksi": "Pulihkan ke server baru",
     "harus": "Toko hidup lagi dalam 4 jam",
     "jangan": "Tidak ada yang tahu caranya",
     "en": {
      "keadaan": "There is a backup each night",
      "aksi": "Restore it to a new server",
      "harus": "The shop works again in 4 hours",
      "jangan": "Nobody knows how to do it"
     }
    },
    {
     "jenis": "negatif",
     "kode": "89fd33",
     "keadaan": "File cadangan malam ini rusak",
     "aksi": "Pulihkan cadangan",
     "harus": "Kerusakannya ketahuan dan cadangan sebelumnya dipakai",
     "jangan": "Baru ketahuan saat toko sudah mati",
     "en": {
      "keadaan": "The backup file of tonight is damaged",
      "aksi": "Restore the backup",
      "harus": "The shop finds the damage and uses the backup before it",
      "jangan": "You find it only when the shop is already offline"
     }
    },
    {
     "jenis": "batas",
     "kode": "8876c0",
     "keadaan": "Server hilang tepat sebelum cadangan berikutnya",
     "aksi": "Pulihkan dan hitung pesanannya",
     "harus": "Data yang hilang paling banyak satu hari",
     "jangan": "Pesanan seminggu ikut hilang",
     "en": {
      "keadaan": "The server is lost just before the next backup",
      "aksi": "Restore and count the orders",
      "harus": "At most one day of data is lost",
      "jangan": "The orders of one week are lost"
     }
    }
   ]
  },
  {
   "id": "NFR-8",
   "teks": "Ketahuan: kalau toko mati, penjual dikabari dalam 5 menit.",
   "en": "Noticed: if the shop goes down, the seller gets a message in 5 minutes.",
   "kode": "da8127",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "ff79b3",
     "keadaan": "Toko berjalan normal",
     "aksi": "Biarkan satu hari",
     "harus": "Tidak ada kabar gangguan",
     "jangan": "Penjual mendapat peringatan palsu setiap jam",
     "en": {
      "keadaan": "The shop works normally",
      "aksi": "Leave it for one day",
      "harus": "There is no failure message",
      "jangan": "The seller gets a false warning each hour"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f1ae36",
     "keadaan": "Server dimatikan di toko latihan",
     "aksi": "Tunggu kabar",
     "harus": "Penjual dikabari dalam 5 menit",
     "jangan": "Penjual tahu dari pembeli yang marah",
     "en": {
      "keadaan": "The server is turned off in the practice shop",
      "aksi": "Wait for the message",
      "harus": "The seller gets a message in 5 minutes",
      "jangan": "The seller hears it from an angry customer"
     }
    },
    {
     "jenis": "batas",
     "kode": "26e037",
     "keadaan": "Halaman depan hidup, tetapi databasenya mati",
     "aksi": "Tunggu kabar",
     "harus": "Tetap dianggap gangguan, dan penjual dikabari",
     "jangan": "Dianggap sehat karena halaman depannya terbuka",
     "en": {
      "keadaan": "The front page works, but the database is down",
      "aksi": "Wait for the message",
      "harus": "It is still a failure, and the seller gets a message",
      "jangan": "It looks healthy because the front page opens"
     }
    }
   ]
  },
  {
   "id": "NFR-9",
   "teks": "Terlacak: setiap perubahan stok dan uang bisa ditelusuri ke orang atau tugasnya, jamnya, dan alasannya.",
   "en": "Traceable: you can trace each change of stock and money to a person or task, the time, and the reason.",
   "kode": "50ac12",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "029191",
     "keadaan": "Stok berkurang satu",
     "aksi": "Telusuri perubahannya",
     "harus": "Terlihat siapa, jam berapa, dan alasannya",
     "jangan": "Hanya angka terakhir yang terlihat",
     "en": {
      "keadaan": "The stock decreased by one",
      "aksi": "Trace the change",
      "harus": "You see who, what time, and why",
      "jangan": "You see only the last number"
     }
    },
    {
     "jenis": "negatif",
     "kode": "ecf8c8",
     "keadaan": "Seorang staf ingin menghapus jejak",
     "aksi": "Hapus catatan perubahan",
     "harus": "Ditolak, karena catatan hanya bisa ditambah",
     "jangan": "Selisih stok tidak bisa dijelaskan",
     "en": {
      "keadaan": "A staff member wants to remove the trace",
      "aksi": "Delete the change record",
      "harus": "The shop refuses, because records can only be added",
      "jangan": "You cannot explain the stock difference"
     }
    },
    {
     "jenis": "batas",
     "kode": "2498bb",
     "keadaan": "Stok berubah karena tugas otomatis",
     "aksi": "Telusuri perubahannya",
     "harus": "Tertulis nama tugasnya, bukan nama orang",
     "jangan": "Pelakunya kosong",
     "en": {
      "keadaan": "An automatic task changed the stock",
      "aksi": "Trace the change",
      "harus": "It shows the name of the task, not a person",
      "jangan": "The name is empty"
     }
    }
   ]
  },
  {
   "id": "NFR-10",
   "teks": "Kuat saat ramai: toko tetap lancar dan stok tetap benar saat 100 pembeli membukanya bersamaan.",
   "en": "Strong when busy: the shop stays fast and the stock stays correct when 100 customers open it at the same time.",
   "kode": "209d51",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "9b2ccc",
     "keadaan": "100 pembeli membuka toko",
     "aksi": "Buka rak bersamaan",
     "harus": "Semua melihat rak dalam 3 detik",
     "jangan": "Sebagian melihat halaman error",
     "en": {
      "keadaan": "100 customers open the shop",
      "aksi": "Open the shelf at the same time",
      "harus": "All see the shelf in 3 seconds",
      "jangan": "Some see an error page"
     }
    },
    {
     "jenis": "negatif",
     "kode": "395d0b",
     "keadaan": "Satu orang mengirim ribuan permintaan",
     "aksi": "Banjiri toko latihan dari satu tempat",
     "harus": "Orang itu dibatasi, dan pembeli lain tetap lancar",
     "jangan": "Satu orang membuat toko macet untuk semua",
     "en": {
      "keadaan": "One person sends thousands of requests",
      "aksi": "Flood the practice shop from one place",
      "harus": "That person is limited, and other customers have no problem",
      "jangan": "One person stops the shop for all"
     }
    },
    {
     "jenis": "batas",
     "kode": "fa65c9",
     "keadaan": "100 pembeli berebut satu baju terakhir",
     "aksi": "Bayar bersamaan",
     "harus": "Tepat satu orang mendapat bajunya",
     "jangan": "Stok minus atau tidak ada yang berhasil",
     "en": {
      "keadaan": "100 customers want the one last shirt",
      "aksi": "Pay at the same time",
      "harus": "Exactly one person gets the shirt",
      "jangan": "The stock goes below zero, or nobody gets it"
     }
    }
   ]
  }
 ]
};
