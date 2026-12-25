# Requirement tests, in English

This is the English text for the test page. The checker reads [uji.md](uji.md). When you change a case there, change it here too.

## Requirements

- FR-1: See the free times for the next 14 days, and book one time with a full address.
- FR-2: See your own bookings, and cancel them 3 hours or more before the start.
- FR-3: Sign up, sign in, and change a forgotten password with a link in an email.
- FR-4: See your own jobs as a technician, upload a photo, and mark the work as done.
- FR-5: Move a booking to another technician with a reason. One technician has 4 homes a day at most.
- FR-6: See a report with the number of services for each month.
- FR-7: Send a reminder one day before the technician comes, and try again if it fails.
- NFR-1 Fast: the free times page shows in 3 seconds on a phone with 4G.
- NFR-2 Secure: only the customer, the technician, and the admin can open a booking. Other accounts are always refused.
- NFR-3 Strong when busy: the app stays fast and one time has one owner when 100 people book at the same time.
- NFR-4 Recoverable: if the app stops, it works again in 4 hours, and at most one day of data is lost.
- NFR-5 Easy to use: at least 4 of 5 new people book a time on a phone without a question.

## Cases

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | Saturday at 10.00 is free | Ani selects that time and enters an address | The booking appears in My schedule, and that time is marked full | Ani must call to be sure |
| FR-1 | negatif | Budi took Saturday at 10.00 a moment ago | Ani selects the same time on an old screen | It is refused, and the nearest free times are shown | Two homes have the same time and technician |
| FR-1 | batas | Today is the 1st | Ani selects the 15th, exactly 14 days later | The booking is accepted, and the 16th is not shown | The 15th is closed because of a one-day mistake |
| FR-2 | positif | Ani's booking is five hours away | Ani cancels it | The status becomes cancelled, and the time is free again | The time stays full after the cancellation |
| FR-2 | negatif | Ani's booking is two hours away | Ani selects Cancel | It is refused, and the admin's number is shown | The technician goes to a booking that was cancelled |
| FR-2 | batas | Ani's booking is exactly 3 hours away | Ani selects Cancel two times | It is cancelled one time, and the technician's home count goes down by one | The count goes down by two |
| FR-3 | positif | Ani forgot the password | Ani opens the link in the email and makes a new password | Ani signs in with the new password, and the session on the old phone closes | The old password still works |
| FR-3 | negatif | Someone guesses Ani's password | They try six times | The sixth attempt is blocked for 15 minutes, although the password is correct | They can continue to try |
| FR-3 | batas | The password link is 30 minutes and one second old | Ani opens it | It shows "This link is no longer valid" and a button to ask for a new one | The page is empty with no explanation |
| FR-4 | positif | Budi completed the work at Ani's home | Budi uploads one photo and selects Mark as done | The status is done, and Ani can see the photo | The photo is only on Budi's phone |
| FR-4 | negatif | Budi is still on the road and there is no photo | Budi marks it as done directly through the backend address | It is refused with the message "Upload the photo first" | The booking is done without proof |
| FR-4 | batas | Budi's internet stops while the photo uploads | Budi selects Mark as done after the connection returns | The screen shows that the photo is not saved, and the status does not change | A half-sent photo counts as proof |
| FR-5 | positif | Budi is ill, and Sari has only 2 homes that day | The admin moves the booking to Sari and writes the reason | The booking moves, and the history shows Budi, Sari, and the reason | The move is not recorded |
| FR-5 | negatif | Sari already has 4 homes that day | The admin moves one more home to Sari | It is refused, and the booking stays with Budi | Sari has 5 homes |
| FR-5 | batas | Sari has exactly 3 homes | Two admins move a home to Sari at the same time | Exactly one is successful, and Sari has 4 homes | Both are successful because both saw the number 3 |
| FR-6 | positif | Last month had 120 done and 8 cancelled | The admin opens the report | The row for last month shows 120 done and 8 cancelled | The cancelled ones are counted as done |
| FR-6 | negatif | Budi is signed in as a technician | Budi opens the report address directly | It is refused and recorded, with no numbers | The numbers show because only the menu is hidden |
| FR-6 | batas | A service is done on the 31st at 23.30 WIB | The admin opens the report for that month | The service is in the same month in WIB time | The service moves to the next month because of the server clock |
| FR-7 | positif | Ani's booking is tomorrow at 10.00 | The reminder is sent today | Ani receives one email with the time and the name of the technician | Ani does not know who will come |
| FR-7 | negatif | The email service is down | The reminder is tried, and then the service works again | It is tried again until it is sent, and the admin sees the ones that still fail | The reminder is lost without a record |
| FR-7 | batas | Ani cancels one minute before the reminder | The background worker takes the job | The status is checked again, and no reminder is sent | Ani gets a reminder for a cancelled booking |
| NFR-1 | positif | A normal phone with 4G internet | Open the free times page | The times show in 3 seconds | The screen is empty until all data is ready |
| NFR-1 | negatif | The internet stops while the page loads | Wait on the page | An error message and a Try again button show | The loading sign never stops |
| NFR-1 | batas | There are 100.000 bookings | Open the free times page | It still shows in 3 seconds, and the query does not read all bookings | The page becomes slower each month |
| NFR-2 | positif | Budi is the technician for Ani's booking | Budi opens the booking | The address and the time show | Budi must ask the admin |
| NFR-2 | negatif | Dina is another customer | Dina changes the booking number in the web address | It shows "Booking not found" | Dina reads Ani's home address |
| NFR-2 | batas | Ani's booking was moved from Budi to Sari | Budi loads the open page again | It shows "Booking not found", because Budi is not the technician now | Budi still sees Ani's address |
| NFR-3 | positif | 100 people open the free times at the same time | Each person selects a different time | All the free ones are saved, and the page stays fast | Some people get an error page |
| NFR-3 | negatif | There is only one free time | 100 people book it at the same time | Exactly one is saved, and 99 people see other times | Two people see that it was successful |
| NFR-3 | batas | Ani selects Book two times because the screen does not change | Two requests come at the same time with the same form code | One booking is saved, and Ani sees one success message | Ani has two bookings |
| NFR-4 | positif | The server fails at 11 at night | The backup is restored in a new place | The app works again in 4 hours with the last bookings from the backup | Nobody knows how to restore it |
| NFR-4 | negatif | The backup file is damaged | The monthly check restores it to an empty database | The damage is found and the admin is told | The damage is found only when the backup is necessary |
| NFR-4 | batas | The server fails one minute before the nightly backup | Yesterday's backup is restored | At most one day is lost, and the customers of that day are told | Nobody is told about the lost data |
| NFR-5 | positif | Five people who never saw this app | Each person books one time on a phone | At least 4 people are successful without a question | People who had help are counted as successful |
| NFR-5 | negatif | A person did not enter the address | They select Book this time | The address field is marked with an explanation, and the other input stays | The button does nothing and gives no explanation |
| NFR-5 | batas | Exactly 4 of 5 people are successful | The result is counted | The target is met, and the problem of the fifth person is still recorded | The fifth person is removed from the notes |
