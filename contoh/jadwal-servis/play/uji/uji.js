// Dibuat siapkan.mjs dari SPEC.md dan rancangan/uji.md. Jangan diedit di sini.
globalThis.PlayUji = {
 "toko": {
  "nama": "Servis Sejuk",
  "warna": "#17663f"
 },
 "umum": true,
 "kebutuhan": [
  {
   "id": "FR-1",
   "teks": "Melihat jam yang masih kosong sampai 14 hari ke depan, lalu memesan satu jam dengan alamat lengkap.",
   "en": "See the free times for the next 14 days, and book one time with a full address.",
   "kode": "393f22",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "d00ffd",
     "keadaan": "Sabtu pukul 10.00 masih kosong",
     "aksi": "Ani memilih jam itu dan mengisi alamatnya",
     "harus": "Jadwalnya muncul di Jadwal saya, dan jam itu bertanda penuh",
     "jangan": "Ani harus menelepon untuk memastikan",
     "en": {
      "keadaan": "Saturday at 10.00 is free",
      "aksi": "Ani selects that time and enters an address",
      "harus": "The booking appears in My schedule, and that time is marked full",
      "jangan": "Ani must call to be sure"
     }
    },
    {
     "jenis": "negatif",
     "kode": "f8b6e9",
     "keadaan": "Budi baru saja mengambil Sabtu pukul 10.00",
     "aksi": "Ani menekan jam yang sama dari layar lama",
     "harus": "Ditolak, dan jam terdekat yang kosong ditampilkan",
     "jangan": "Dua rumah punya jam dan teknisi yang sama",
     "en": {
      "keadaan": "Budi took Saturday at 10.00 a moment ago",
      "aksi": "Ani selects the same time on an old screen",
      "harus": "It is refused, and the nearest free times are shown",
      "jangan": "Two homes have the same time and technician"
     }
    },
    {
     "jenis": "batas",
     "kode": "ebd96a",
     "keadaan": "Hari ini tanggal 1",
     "aksi": "Ani memilih tanggal 15, tepat 14 hari lagi",
     "harus": "Masih bisa dipesan, dan tanggal 16 tidak ditampilkan",
     "jangan": "Tanggal 15 tertutup karena salah hitung satu hari",
     "en": {
      "keadaan": "Today is the 1st",
      "aksi": "Ani selects the 15th, exactly 14 days later",
      "harus": "The booking is accepted, and the 16th is not shown",
      "jangan": "The 15th is closed because of a one-day mistake"
     }
    }
   ]
  },
  {
   "id": "FR-2",
   "teks": "Melihat jadwal miliknya sendiri, dan membatalkannya paling lambat 3 jam sebelumnya.",
   "en": "See your own bookings, and cancel them 3 hours or more before the start.",
   "kode": "32213d",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "ddfd63",
     "keadaan": "Jadwal Ani masih lima jam lagi",
     "aksi": "Ani membatalkannya",
     "harus": "Statusnya menjadi batal, dan jamnya kosong lagi",
     "jangan": "Jamnya tetap penuh setelah batal",
     "en": {
      "keadaan": "Ani's booking is five hours away",
      "aksi": "Ani cancels it",
      "harus": "The status becomes cancelled, and the time is free again",
      "jangan": "The time stays full after the cancellation"
     }
    },
    {
     "jenis": "negatif",
     "kode": "bc3262",
     "keadaan": "Jadwal Ani dua jam lagi",
     "aksi": "Ani menekan Batalkan",
     "harus": "Ditolak, dan nomor admin ditampilkan",
     "jangan": "Teknisi tetap berangkat ke jadwal yang sudah batal",
     "en": {
      "keadaan": "Ani's booking is two hours away",
      "aksi": "Ani selects Cancel",
      "harus": "It is refused, and the admin's number is shown",
      "jangan": "The technician goes to a booking that was cancelled"
     }
    },
    {
     "jenis": "batas",
     "kode": "a0443a",
     "keadaan": "Jadwal Ani tepat 3 jam lagi",
     "aksi": "Ani menekan Batalkan dua kali",
     "harus": "Dibatalkan satu kali, dan hitungan rumah teknisi berkurang satu",
     "jangan": "Hitungannya berkurang dua",
     "en": {
      "keadaan": "Ani's booking is exactly 3 hours away",
      "aksi": "Ani selects Cancel two times",
      "harus": "It is cancelled one time, and the technician's home count goes down by one",
      "jangan": "The count goes down by two"
     }
    }
   ]
  },
  {
   "id": "FR-3",
   "teks": "Mendaftar, masuk, dan mengganti password yang lupa lewat tautan di email.",
   "en": "Sign up, sign in, and change a forgotten password with a link in an email.",
   "kode": "93b591",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "fc82bd",
     "keadaan": "Ani lupa password",
     "aksi": "Ani membuka tautan di email dan membuat password baru",
     "harus": "Ani masuk dengan password baru, dan sesi di HP lamanya tertutup",
     "jangan": "Password lama masih bisa dipakai",
     "en": {
      "keadaan": "Ani forgot the password",
      "aksi": "Ani opens the link in the email and makes a new password",
      "harus": "Ani signs in with the new password, and the session on the old phone closes",
      "jangan": "The old password still works"
     }
    },
    {
     "jenis": "negatif",
     "kode": "1df4d0",
     "keadaan": "Seseorang menebak password Ani",
     "aksi": "Ia mencoba enam kali",
     "harus": "Percobaan keenam ditahan 15 menit, walaupun passwordnya benar",
     "jangan": "Ia boleh mencoba terus",
     "en": {
      "keadaan": "Someone guesses Ani's password",
      "aksi": "They try six times",
      "harus": "The sixth attempt is blocked for 15 minutes, although the password is correct",
      "jangan": "They can continue to try"
     }
    },
    {
     "jenis": "batas",
     "kode": "7bc314",
     "keadaan": "Tautan lupa password berumur 30 menit lebih satu detik",
     "aksi": "Ani membukanya",
     "harus": "Muncul \"Tautan sudah tidak berlaku\" dan tombol untuk meminta yang baru",
     "jangan": "Halamannya kosong tanpa penjelasan",
     "en": {
      "keadaan": "The password link is 30 minutes and one second old",
      "aksi": "Ani opens it",
      "harus": "It shows \"This link is no longer valid\" and a button to ask for a new one",
      "jangan": "The page is empty with no explanation"
     }
    }
   ]
  },
  {
   "id": "FR-4",
   "teks": "Melihat jadwalnya sendiri, mengunggah foto, lalu menandai pekerjaan selesai.",
   "en": "See your own jobs as a technician, upload a photo, and mark the work as done.",
   "kode": "809c2e",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "917e69",
     "keadaan": "Budi sudah selesai di rumah Ani",
     "aksi": "Budi mengunggah satu foto, lalu menekan Tandai selesai",
     "harus": "Statusnya selesai, dan Ani bisa melihat fotonya",
     "jangan": "Fotonya hanya ada di HP Budi",
     "en": {
      "keadaan": "Budi completed the work at Ani's home",
      "aksi": "Budi uploads one photo and selects Mark as done",
      "harus": "The status is done, and Ani can see the photo",
      "jangan": "The photo is only on Budi's phone"
     }
    },
    {
     "jenis": "negatif",
     "kode": "56ebc7",
     "keadaan": "Budi masih di jalan dan belum ada foto",
     "aksi": "Budi menandai selesai langsung lewat alamat backend",
     "harus": "Ditolak dengan pesan \"Unggah fotonya dulu\"",
     "jangan": "Jadwalnya selesai tanpa bukti",
     "en": {
      "keadaan": "Budi is still on the road and there is no photo",
      "aksi": "Budi marks it as done directly through the backend address",
      "harus": "It is refused with the message \"Upload the photo first\"",
      "jangan": "The booking is done without proof"
     }
    },
    {
     "jenis": "batas",
     "kode": "ea87f6",
     "keadaan": "Internet Budi putus saat foto sedang diunggah",
     "aksi": "Budi menekan Tandai selesai setelah tersambung lagi",
     "harus": "Layar menunjukkan fotonya belum tersimpan, dan statusnya belum berubah",
     "jangan": "Foto yang setengah terkirim dianggap bukti",
     "en": {
      "keadaan": "Budi's internet stops while the photo uploads",
      "aksi": "Budi selects Mark as done after the connection returns",
      "harus": "The screen shows that the photo is not saved, and the status does not change",
      "jangan": "A half-sent photo counts as proof"
     }
    }
   ]
  },
  {
   "id": "FR-5",
   "teks": "Memindahkan jadwal ke teknisi lain dengan menulis alasannya, paling banyak 4 rumah sehari untuk satu teknisi.",
   "en": "Move a booking to another technician with a reason. One technician has 4 homes a day at most.",
   "kode": "ad1090",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "d35742",
     "keadaan": "Budi sakit, dan Sari baru punya 2 rumah hari itu",
     "aksi": "Admin memindahkan jadwal ke Sari dan menulis alasannya",
     "harus": "Jadwalnya pindah, dan riwayatnya menyebut Budi, Sari, serta alasannya",
     "jangan": "Pindahnya tidak tercatat",
     "en": {
      "keadaan": "Budi is ill, and Sari has only 2 homes that day",
      "aksi": "The admin moves the booking to Sari and writes the reason",
      "harus": "The booking moves, and the history shows Budi, Sari, and the reason",
      "jangan": "The move is not recorded"
     }
    },
    {
     "jenis": "negatif",
     "kode": "a5d67b",
     "keadaan": "Sari sudah punya 4 rumah hari itu",
     "aksi": "Admin memindahkan satu rumah lagi ke Sari",
     "harus": "Ditolak, dan jadwalnya tetap milik Budi",
     "jangan": "Sari mendapat 5 rumah",
     "en": {
      "keadaan": "Sari already has 4 homes that day",
      "aksi": "The admin moves one more home to Sari",
      "harus": "It is refused, and the booking stays with Budi",
      "jangan": "Sari has 5 homes"
     }
    },
    {
     "jenis": "batas",
     "kode": "618198",
     "keadaan": "Sari punya tepat 3 rumah",
     "aksi": "Dua admin memindahkan rumah ke Sari pada saat yang sama",
     "harus": "Tepat satu yang berhasil, dan Sari punya 4 rumah",
     "jangan": "Keduanya berhasil karena sama-sama melihat angka 3",
     "en": {
      "keadaan": "Sari has exactly 3 homes",
      "aksi": "Two admins move a home to Sari at the same time",
      "harus": "Exactly one is successful, and Sari has 4 homes",
      "jangan": "Both are successful because both saw the number 3"
     }
    }
   ]
  },
  {
   "id": "FR-6",
   "teks": "Melihat laporan jumlah servis per bulan.",
   "en": "See a report with the number of services for each month.",
   "kode": "3abd6d",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a7e818",
     "keadaan": "Bulan lalu ada 120 selesai dan 8 batal",
     "aksi": "Admin membuka laporan",
     "harus": "Baris bulan lalu menunjukkan 120 selesai dan 8 batal",
     "jangan": "Yang batal ikut dihitung selesai",
     "en": {
      "keadaan": "Last month had 120 done and 8 cancelled",
      "aksi": "The admin opens the report",
      "harus": "The row for last month shows 120 done and 8 cancelled",
      "jangan": "The cancelled ones are counted as done"
     }
    },
    {
     "jenis": "negatif",
     "kode": "fb7867",
     "keadaan": "Budi masuk sebagai teknisi",
     "aksi": "Budi membuka alamat laporan langsung",
     "harus": "Ditolak dan dicatat, tanpa angka apa pun",
     "jangan": "Angkanya tampil karena hanya menunya yang disembunyikan",
     "en": {
      "keadaan": "Budi is signed in as a technician",
      "aksi": "Budi opens the report address directly",
      "harus": "It is refused and recorded, with no numbers",
      "jangan": "The numbers show because only the menu is hidden"
     }
    },
    {
     "jenis": "batas",
     "kode": "ab51f3",
     "keadaan": "Servis selesai tanggal 31 pukul 23.30 WIB",
     "aksi": "Admin membuka laporan bulan itu",
     "harus": "Servis itu masuk bulan yang sama menurut WIB",
     "jangan": "Servis itu pindah ke bulan berikutnya karena jam server",
     "en": {
      "keadaan": "A service is done on the 31st at 23.30 WIB",
      "aksi": "The admin opens the report for that month",
      "harus": "The service is in the same month in WIB time",
      "jangan": "The service moves to the next month because of the server clock"
     }
    }
   ]
  },
  {
   "id": "FR-7",
   "teks": "Mengirim pengingat ke pelanggan satu hari sebelum teknisi datang, dan mencoba lagi kalau gagal.",
   "en": "Send a reminder one day before the technician comes, and try again if it fails.",
   "kode": "410327",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "5ba1ec",
     "keadaan": "Jadwal Ani besok pukul 10.00",
     "aksi": "Pengingat dikirim hari ini",
     "harus": "Ani menerima satu email berisi jam dan nama teknisi",
     "jangan": "Ani tidak tahu siapa yang datang",
     "en": {
      "keadaan": "Ani's booking is tomorrow at 10.00",
      "aksi": "The reminder is sent today",
      "harus": "Ani receives one email with the time and the name of the technician",
      "jangan": "Ani does not know who will come"
     }
    },
    {
     "jenis": "negatif",
     "kode": "66cd15",
     "keadaan": "Layanan email sedang mati",
     "aksi": "Pengingat dicoba, lalu layanannya hidup lagi",
     "harus": "Dicoba lagi sampai terkirim, dan admin melihat yang masih gagal",
     "jangan": "Pengingatnya hilang tanpa catatan",
     "en": {
      "keadaan": "The email service is down",
      "aksi": "The reminder is tried, and then the service works again",
      "harus": "It is tried again until it is sent, and the admin sees the ones that still fail",
      "jangan": "The reminder is lost without a record"
     }
    },
    {
     "jenis": "batas",
     "kode": "32a080",
     "keadaan": "Ani membatalkan satu menit sebelum pengingat dikirim",
     "aksi": "Pekerja belakang mengambil tugasnya",
     "harus": "Statusnya dicek lagi, dan pengingat tidak dikirim",
     "jangan": "Ani mendapat pengingat untuk jadwal yang batal",
     "en": {
      "keadaan": "Ani cancels one minute before the reminder",
      "aksi": "The background worker takes the job",
      "harus": "The status is checked again, and no reminder is sent",
      "jangan": "Ani gets a reminder for a cancelled booking"
     }
    }
   ]
  },
  {
   "id": "NFR-1",
   "teks": "Cepat: halaman jam kosong tampil dalam 3 detik di HP dengan internet 4G.",
   "en": "Fast: the free times page shows in 3 seconds on a phone with 4G.",
   "kode": "3ed778",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "3e662d",
     "keadaan": "HP biasa dengan internet 4G",
     "aksi": "Buka halaman jam kosong",
     "harus": "Jamnya tampil dalam 3 detik",
     "jangan": "Layarnya kosong sampai semua data siap",
     "en": {
      "keadaan": "A normal phone with 4G internet",
      "aksi": "Open the free times page",
      "harus": "The times show in 3 seconds",
      "jangan": "The screen is empty until all data is ready"
     }
    },
    {
     "jenis": "negatif",
     "kode": "584d17",
     "keadaan": "Internet putus saat halaman dimuat",
     "aksi": "Tunggu di halaman itu",
     "harus": "Muncul pesan gagal dan tombol Coba lagi",
     "jangan": "Tulisan memuat berputar selamanya",
     "en": {
      "keadaan": "The internet stops while the page loads",
      "aksi": "Wait on the page",
      "harus": "An error message and a Try again button show",
      "jangan": "The loading sign never stops"
     }
    },
    {
     "jenis": "batas",
     "kode": "749abe",
     "keadaan": "Sudah ada 100.000 jadwal",
     "aksi": "Buka halaman jam kosong",
     "harus": "Tetap tampil dalam 3 detik, dan query-nya tidak membaca semua jadwal",
     "jangan": "Halamannya makin lambat setiap bulan",
     "en": {
      "keadaan": "There are 100.000 bookings",
      "aksi": "Open the free times page",
      "harus": "It still shows in 3 seconds, and the query does not read all bookings",
      "jangan": "The page becomes slower each month"
     }
    }
   ]
  },
  {
   "id": "NFR-2",
   "teks": "Aman: satu jadwal hanya bisa dibuka oleh pelanggannya, teknisinya, dan admin. Akun lain selalu ditolak.",
   "en": "Secure: only the customer, the technician, and the admin can open a booking. Other accounts are always refused.",
   "kode": "408ff7",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b0f994",
     "keadaan": "Budi adalah teknisi untuk jadwal Ani",
     "aksi": "Budi membuka jadwal itu",
     "harus": "Alamat dan jamnya tampil",
     "jangan": "Budi harus bertanya ke admin",
     "en": {
      "keadaan": "Budi is the technician for Ani's booking",
      "aksi": "Budi opens the booking",
      "harus": "The address and the time show",
      "jangan": "Budi must ask the admin"
     }
    },
    {
     "jenis": "negatif",
     "kode": "a75ddd",
     "keadaan": "Dina adalah pelanggan lain",
     "aksi": "Dina mengganti nomor jadwal di alamat web",
     "harus": "Muncul \"Jadwal tidak ditemukan\"",
     "jangan": "Dina membaca alamat rumah Ani",
     "en": {
      "keadaan": "Dina is another customer",
      "aksi": "Dina changes the booking number in the web address",
      "harus": "It shows \"Booking not found\"",
      "jangan": "Dina reads Ani's home address"
     }
    },
    {
     "jenis": "batas",
     "kode": "25f59a",
     "keadaan": "Jadwal Ani baru dipindahkan dari Budi ke Sari",
     "aksi": "Budi memuat ulang halaman yang masih terbuka",
     "harus": "Muncul \"Jadwal tidak ditemukan\", karena Budi bukan teknisinya lagi",
     "jangan": "Budi masih melihat alamat Ani",
     "en": {
      "keadaan": "Ani's booking was moved from Budi to Sari",
      "aksi": "Budi loads the open page again",
      "harus": "It shows \"Booking not found\", because Budi is not the technician now",
      "jangan": "Budi still sees Ani's address"
     }
    }
   ]
  },
  {
   "id": "NFR-3",
   "teks": "Kuat saat ramai: aplikasi tetap lancar dan satu jam tetap milik satu orang saat 100 orang memesan bersamaan.",
   "en": "Strong when busy: the app stays fast and one time has one owner when 100 people book at the same time.",
   "kode": "3dc09f",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "b0613e",
     "keadaan": "100 orang membuka jam kosong bersamaan",
     "aksi": "Masing-masing memilih jam yang berbeda",
     "harus": "Semua yang jamnya kosong tersimpan, dan halamannya tetap lancar",
     "jangan": "Sebagian mendapat halaman gagal",
     "en": {
      "keadaan": "100 people open the free times at the same time",
      "aksi": "Each person selects a different time",
      "harus": "All the free ones are saved, and the page stays fast",
      "jangan": "Some people get an error page"
     }
    },
    {
     "jenis": "negatif",
     "kode": "809b4c",
     "keadaan": "Tinggal satu jam kosong",
     "aksi": "100 orang memesannya bersamaan",
     "harus": "Tepat satu tersimpan, dan 99 orang ditawari jam lain",
     "jangan": "Dua orang mendapat kabar berhasil",
     "en": {
      "keadaan": "There is only one free time",
      "aksi": "100 people book it at the same time",
      "harus": "Exactly one is saved, and 99 people see other times",
      "jangan": "Two people see that it was successful"
     }
    },
    {
     "jenis": "batas",
     "kode": "6fa1c9",
     "keadaan": "Ani menekan Pesan dua kali karena layarnya diam",
     "aksi": "Dua permintaan tiba bersamaan dengan kode isian yang sama",
     "harus": "Satu jadwal tersimpan, dan Ani melihat satu keterangan berhasil",
     "jangan": "Ani punya dua jadwal",
     "en": {
      "keadaan": "Ani selects Book two times because the screen does not change",
      "aksi": "Two requests come at the same time with the same form code",
      "harus": "One booking is saved, and Ani sees one success message",
      "jangan": "Ani has two bookings"
     }
    }
   ]
  },
  {
   "id": "NFR-4",
   "teks": "Bisa pulih: kalau aplikasi mati, aplikasi hidup lagi dalam 4 jam, dan paling banyak data satu hari yang hilang.",
   "en": "Recoverable: if the app stops, it works again in 4 hours, and at most one day of data is lost.",
   "kode": "2f98a9",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "3f75f2",
     "keadaan": "Server rusak pukul 11 malam",
     "aksi": "Cadangan dipulihkan ke tempat baru",
     "harus": "Aplikasi hidup lagi dalam 4 jam dengan jadwal terakhir dari cadangan",
     "jangan": "Tidak ada yang tahu cara memulihkannya",
     "en": {
      "keadaan": "The server fails at 11 at night",
      "aksi": "The backup is restored in a new place",
      "harus": "The app works again in 4 hours with the last bookings from the backup",
      "jangan": "Nobody knows how to restore it"
     }
    },
    {
     "jenis": "negatif",
     "kode": "ef5742",
     "keadaan": "File cadangan rusak",
     "aksi": "Pemeriksaan bulanan memulihkannya ke database kosong",
     "harus": "Kerusakannya ketahuan dan admin dikabari",
     "jangan": "Rusaknya baru ketahuan saat dibutuhkan",
     "en": {
      "keadaan": "The backup file is damaged",
      "aksi": "The monthly check restores it to an empty database",
      "harus": "The damage is found and the admin is told",
      "jangan": "The damage is found only when the backup is necessary"
     }
    },
    {
     "jenis": "batas",
     "kode": "783c88",
     "keadaan": "Server rusak satu menit sebelum cadangan malam",
     "aksi": "Cadangan kemarin dipulihkan",
     "harus": "Yang hilang paling banyak satu hari, dan pelanggan hari itu dikabari",
     "jangan": "Data yang hilang tidak diberitahukan",
     "en": {
      "keadaan": "The server fails one minute before the nightly backup",
      "aksi": "Yesterday's backup is restored",
      "harus": "At most one day is lost, and the customers of that day are told",
      "jangan": "Nobody is told about the lost data"
     }
    }
   ]
  },
  {
   "id": "NFR-5",
   "teks": "Mudah dipakai: minimal 4 dari 5 orang baru berhasil memesan jam di HP tanpa bertanya.",
   "en": "Easy to use: at least 4 of 5 new people book a time on a phone without a question.",
   "kode": "cbfef5",
   "kasus": [
    {
     "jenis": "positif",
     "kode": "a0408d",
     "keadaan": "Lima orang yang belum pernah melihat aplikasi ini",
     "aksi": "Masing-masing memesan satu jam di HP",
     "harus": "Minimal 4 orang berhasil tanpa bertanya",
     "jangan": "Yang dibantu ikut dihitung berhasil",
     "en": {
      "keadaan": "Five people who never saw this app",
      "aksi": "Each person books one time on a phone",
      "harus": "At least 4 people are successful without a question",
      "jangan": "People who had help are counted as successful"
     }
    },
    {
     "jenis": "negatif",
     "kode": "5338f9",
     "keadaan": "Seseorang belum mengisi alamat",
     "aksi": "Ia menekan Pesan jam ini",
     "harus": "Kolom alamat ditandai dengan penjelasan, dan isian lain tetap ada",
     "jangan": "Tombolnya diam tanpa penjelasan",
     "en": {
      "keadaan": "A person did not enter the address",
      "aksi": "They select Book this time",
      "harus": "The address field is marked with an explanation, and the other input stays",
      "jangan": "The button does nothing and gives no explanation"
     }
    },
    {
     "jenis": "batas",
     "kode": "9eb999",
     "keadaan": "Tepat 4 dari 5 orang berhasil",
     "aksi": "Hasilnya dihitung",
     "harus": "Targetnya tercapai, dan masalah orang kelima tetap dicatat",
     "jangan": "Orang kelima dihapus dari catatan",
     "en": {
      "keadaan": "Exactly 4 of 5 people are successful",
      "aksi": "The result is counted",
      "harus": "The target is met, and the problem of the fifth person is still recorded",
      "jangan": "The fifth person is removed from the notes"
     }
    }
   ]
  }
 ]
};
