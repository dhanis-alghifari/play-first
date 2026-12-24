# Requirement tests, in English

This is the English text for the test page. The checker reads [uji.md](uji.md). When you change a case there, change it here too.

## Requirements

- FR-1: See the cakes, their prices, and the available dates.
- FR-2: Sign up and sign in to an account.
- FR-3: Pick a delivery date, at least 1 day before. Full dates and days off cannot be picked.
- FR-4: Write a special request for each cake, at most 200 characters.
- FR-5: Pick a city to see the delivery cost, then create an order with a full address.
- FR-6: Pay for an order. The price is the price from the time of the order, and the slot for the date is checked again.
- FR-7: Move an unpaid order to another date, for example because its date is full.
- FR-8: Cancel an order that is not paid.
- FR-9: See your own orders with their status.
- FR-10: Change a forgotten password with a link in an email.
- FR-11: Add a cake, change its price, and hide a cake that is no longer sold.
- FR-12: Set the number of orders per day and the days off.
- FR-13: See the cakes to make for one day, with their special requests.
- FR-14: See all orders and mark the ones that were sent.
- FR-15: Receive the payment message, change the order to paid, then email the buyer and the seller.
- FR-16: Return money that arrives for a cancelled order.
- FR-17: Cancel an order that is not paid in 24 hours, or earlier if its order deadline has passed.
- NFR-1 Fast: the list of cakes appears in 3 seconds on a phone with 4G.
- NFR-2 Secure: only the buyer and the seller can open an order. Other accounts are always refused.
- NFR-3 Strong when busy: the shop stays smooth and the daily slots are never exceeded when 100 buyers open it at the same time.
- NFR-4 Recoverable: if the shop stops, it works again in 4 hours, and at most one day of data is lost.
- NFR-5 Easy to use: at least 4 of 5 new people can buy on a phone without a question.
- NFR-6 On time: all date limits use the shop's clock (WIB), never the clock on a buyer's phone.

## Cases

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | Friday is full, Saturday still has slots | Open the shop and look at the dates | The cakes and prices appear, Friday is marked full, Saturday can be picked | All the dates look the same |
| FR-1 | negatif | The seller hid the pineapple cookies | Open the shop | The cookies are not on the shelf | The cookies can still be ordered |
| FR-1 | batas | Saturday has exactly 1 slot left | Look at Saturday | Saturday can still be picked | Saturday is marked full too early |
| FR-2 | positif | Ani has no account | Sign up, sign out, then sign in again | Ani is signed in and sees My orders | Ani must sign up again |
| FR-2 | negatif | Ani has an account | Sign in with a wrong password | The message says "Wrong email or password" | The message says that only the password is wrong |
| FR-2 | batas | Ani's email is stored in lowercase | Sign in with ANI@CONTOH.TEST | Ani enters the same account | One email has two accounts |
| FR-3 | positif | Today is Thursday | Pick Saturday | The order is for Saturday | The order has no date |
| FR-3 | negatif | Today is Saturday | Send an order for today without the button | It is refused, and the text explains the 1 day limit | The order gets in because only the button was locked |
| FR-3 | batas | The shop's clock says Friday, 23:59 | Pick Saturday and create the order | It is accepted because the day has not changed | It is refused although it is still 1 day before |
| FR-4 | positif | Ani orders a birthday cake | Write "Happy birthday, Dina" | The text appears in the order and in the seller's list | The seller must ask for it in a chat |
| FR-4 | negatif | Ani writes 201 characters | Create the order | It is refused, the field is marked, and the text stays | The text is cut without a warning |
| FR-4 | batas | Ani writes exactly 200 characters with an emoji | Create the order | It is accepted and shown in full | The last character is missing |
| FR-5 | positif | Ani's cart has one cake | Pick Bandung, enter the address, create the order | The delivery cost shows before payment, and the total is the same in the order | The delivery cost appears after the money is taken |
| FR-5 | negatif | Ani's cart has one cake | Create the order without an address | It is refused, and the address field is marked | The order has no destination |
| FR-5 | batas | The internet stops after Ani clicks Order | Click Order one more time | There is still one order | Ani has two orders |
| FR-6 | positif | Ani's order of Rp250.000 is not paid, Saturday has slots | Pay for the order | The order is paid and Saturday has one slot less | The Saturday slots do not change |
| FR-6 | negatif | The deadline for Saturday has passed | Pay for the Saturday order | No money is taken, and the nearest date is shown | Money arrives for a cake that cannot be made in time |
| FR-6 | batas | Ani's internet is slow | Click Pay two times quickly | The money is taken one time and one slot is used | One order uses two slots |
| FR-7 | positif | Saturday is full, Ani's order is not paid | Move it to Sunday, then pay | The order is for Sunday and is paid | Ani must enter everything again |
| FR-7 | negatif | Sunday is a day off | Move the order to Sunday | It is refused, and the old date stays | The order loses its date |
| FR-7 | batas | Ani just paid for the order on another phone | Change the date on the old screen | It is refused because it is paid, and the slots do not change | Slots on two dates are used |
| FR-8 | positif | Ani's order is not paid | Cancel the order | The status changes to cancelled and the order stays in the list | The order disappears without a record |
| FR-8 | negatif | Ani's order is paid | Cancel the order | It is refused, and the screen shows how to contact the seller | The order is cancelled but the money stays in the shop |
| FR-8 | batas | A payment is in progress and a slot is taken | Cancel on two phones at the same time | The slot opens exactly one time | Two slots open |
| FR-9 | positif | Ani has two orders | Open My orders | Two orders appear with their dates and statuses | Only the latest order appears |
| FR-9 | negatif | Budi is signed in with another account | Open the web address of Ani's order | The message says "Order not found" | Ani's address and phone number appear |
| FR-9 | batas | Ani has never ordered | Open My orders | The page says "No orders yet" and has a button to see products | An error page because the list is empty |
| FR-10 | positif | Ani forgot the password | Ask for a link, then set a new password | Ani signs in with the new password | The old password still works |
| FR-10 | negatif | That email has no account | Ask for a link for that email | The message is the same as for a known email | The message reveals who has an account |
| FR-10 | batas | The link was used one time | Open the same link again | It is refused, and there is a Send again button | The old link can change the password again |
| FR-11 | positif | Brownies cost Rp95.000 | Change the price to Rp99.000 | The shelf shows Rp99.000 | The price of old orders changes too |
| FR-11 | negatif | The seller makes a typing error | Enter 0 as the price | It is refused and the old price stays | The cake is free |
| FR-11 | batas | Ani ordered at the old price and has not paid | Change the price, then Ani pays | Ani pays the price from the time of the order | Ani pays the new price without a warning |
| FR-12 | positif | The Sunday limit is 20 orders | Mark Sunday as a day off | Sunday can no longer be picked in the shop | Buyers can still order for Sunday |
| FR-12 | negatif | Saturday already has 15 orders | Lower the Saturday limit to 10 | It is refused, and the text says that there are 15 orders | Five paid orders disappear |
| FR-12 | batas | Saturday already has 15 orders | Lower the Saturday limit to exactly 15 | It is accepted, and Saturday is full immediately | One more order can get in |
| FR-13 | positif | Two paid orders for Saturday have one brownie box each | Open the list for Saturday | It shows 2 brownie boxes and the special requests | The seller must add the numbers |
| FR-13 | negatif | One order for Saturday is not paid | Open the list for Saturday | That order is not counted | A cake is made for an order that is not paid |
| FR-13 | batas | There are no orders for Monday | Open the list for Monday | The page says "There is nothing to make for this day" | The list of the previous day appears |
| FR-14 | positif | Order 101 is paid | Mark it as sent | Ani's status changes to Sent | The status changes only on the seller's screen |
| FR-14 | negatif | Order 102 is not paid | Mark it as sent | It is refused and the status stays Waiting for payment | The cake is sent before the money arrives |
| FR-14 | batas | Order 101 is already marked as sent | Click Mark as sent one more time | The status stays, and there is no second message | Ani gets two messages |
| FR-15 | positif | Ani just paid | The payment message arrives | The order is paid, then Ani and the seller get an email | The seller must check the bank account |
| FR-15 | negatif | Someone sends a false payment message | Receive a message without a correct signature | It is refused, and the shop asks the payment service | The order is paid without money |
| FR-15 | batas | Ani paid on Friday at 23:58, the message arrives on Saturday at 00:03 | Receive the payment message for Saturday | The order is paid because its slot was on hold | The order is refused although Ani paid in time |
| FR-16 | positif | Ani's order is cancelled, then the money arrives | Receive the late payment message | One refund is created and the order stays cancelled | Ani's money stays in the shop |
| FR-16 | negatif | Ani's payment failed | Receive the failure message | No refund is created | The shop sends money that never arrived |
| FR-16 | batas | The same late message arrives two times | Receive both | The money goes back exactly one time | Ani gets the refund two times |
| FR-17 | positif | An order is not paid for 24 hours | Let the time limit pass | The order is cancelled automatically | The order waits forever |
| FR-17 | negatif | An order was paid yesterday | Let 24 hours pass | The order stays paid | A paid order is cancelled |
| FR-17 | batas | On Friday at 20:00, Ani orders for Saturday | Wait until after 23:59 | The order is cancelled at the order deadline, not after 24 hours | The order can still be paid on Saturday |
| NFR-1 | positif | The shop has 20 cakes | Open it on a phone with 4G | The list appears in 3 seconds | The screen is empty for more than 3 seconds |
| NFR-1 | negatif | One photo does not load | Open the shop | The other cakes appear, and that photo is a plain box | The whole shelf fails |
| NFR-1 | batas | The shop has 5,000 practice cakes | Open it on a phone with 4G | The first 24 cakes appear in 3 seconds | All 5,000 cakes load at one time |
| NFR-2 | positif | The seller is signed in | Open Ani's order | The contents and delivery address appear | The seller does not know the destination |
| NFR-2 | negatif | Budi is signed in as a buyer | Send a request to change the Saturday slots | The backend refuses it, and the slots do not change | It works because only the button was hidden |
| NFR-2 | batas | Ani's order page is still open on an old phone | Sign out, then reload the page on the old phone | The page asks for sign-in | Ani's address still appears on the old phone |
| NFR-3 | positif | 100 buyers open the shop at the same time | Open the shelf | Everyone sees the cakes in 3 seconds | Some buyers get an error page |
| NFR-3 | negatif | Saturday has 20 of 20 orders | Ten buyers pay for Saturday | All are refused and no money is taken | There is an order number 21 |
| NFR-3 | batas | Saturday is empty, the limit is 20 | 100 buyers pay at the same time | Exactly 20 orders are paid | Order number 21 is paid too |
| NFR-4 | positif | There is a backup from last night | Restore it to a new server | The shop works again in 4 hours | No one knows the procedure |
| NFR-4 | negatif | The backup file is damaged | Run the backup check | The seller is told that the backup is damaged | The damage is found only when the backup is needed |
| NFR-4 | batas | The server fails just before tonight's backup | Restore yesterday's backup | At most one day is lost, and the payments are matched again | Saturday gets too many orders because of the lost ones |
| NFR-5 | positif | Five new people have a phone | Ask them to order a cake for Saturday | At least 4 people succeed without a question | The shop owner helps to press the buttons |
| NFR-5 | negatif | One person picks a full date | See what happens | The date cannot be pressed and says full | The button does nothing and gives no reason |
| NFR-5 | batas | Only 3 of 5 people succeed | Compare this with the target | The target is not met, and one improvement is selected before the next test | The result is rounded up to a success |
| NFR-6 | positif | The buyer is in Jayapura, in another time zone | Pick a date in the shop | The deadline is shown and calculated in WIB | The deadline moves by two hours |
| NFR-6 | negatif | The clock on Ani's phone is one day behind | Order for a date after its deadline | It is refused because the backend uses the shop's clock | The order is accepted because of the phone's clock |
| NFR-6 | batas | The server uses UTC, the shop's time is Saturday, 00:01 | Order for Saturday | It is refused because the day has changed at the shop | It is accepted because the server still says Friday |
