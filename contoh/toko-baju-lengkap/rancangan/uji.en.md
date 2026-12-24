# Requirement tests, in English

This is the English text for the test page. The checker reads [uji.md](uji.md). When you change a case there, change it here too.

## Requirements

- FR-1: Look at the list of clothes, search for clothes, and see the stock of each size.
- FR-2: Sign up and sign in to an account.
- FR-3: Select a city in the cart to see the delivery fee, then make an order with a full address.
- FR-4: Pay for an order. The price is the price from the time of the order.
- FR-5: Cancel an order that is not paid.
- FR-6: See your own orders with their status.
- FR-7: Join a waiting list if the size is sold out at payment, and get an email when it is back.
- FR-13: Change a forgotten password with a link in an email.
- FR-14: Ask for an exchange in 7 days or less after you receive the order.
- FR-8: Add products, change prices, and set the stock of each size.
- FR-9: Delete a product. It is gone from the shop, but old orders keep their contents.
- FR-10: See all orders and mark the orders that were sent.
- FR-15: Change the delivery fee and the payment time limit on the settings page.
- FR-16: Answer exchange requests.
- FR-11: Receive messages from the payment service and change the order status.
- FR-12: Give a refund if a payment arrives for a cancelled order.
- FR-17: Email a receipt to the customer and a paid-order message to the seller.
- FR-18: Ask for the status of unclear payments every 10 minutes.
- FR-19: Staff identify themselves with a PIN on the shared tablet.
- FR-20: Record sales in the kiosk, also when the internet is down.
- FR-21: Cancel a kiosk sale with a reason and an approval. The record stays and the stock comes back.
- FR-22: Record new items, damaged items, and count corrections with a photo. The shop asks again about unusual numbers.
- FR-23: The courier marks an order as delivered with a photo and a location.
- FR-24: Answer chats about items, delivery fees, and the customer's own orders, and call the seller when the answer is not known.
- FR-25: Prepare refunds and orders to suppliers. The seller approves them.
- FR-26: Send a sales report each morning, and send a message if the task fails.
- NFR-1 Secure: the backend checks access each time data is opened or changed. It is not sufficient to hide a button.
- NFR-2 Correct: the stock never goes below zero, and one order can be paid only one time, also when many people press at the same time.
- NFR-3 Resilient: late or repeated payment messages do not damage the records.
- NFR-4 Fast: the list of clothes shows in 3 seconds on a phone with 4G internet.
- NFR-5 Easy to use: all pages work well on a phone screen and use everyday language. At least 4 of 5 new people can shop without a question.
- NFR-6 Private: the payment service keeps card and bank data. The shop does not save it.
- NFR-7 Recoverable: if the server is lost, the shop works again in 4 hours, and at most one day of data is lost.
- NFR-8 Noticed: if the shop goes down, the seller gets a message in 5 minutes.
- NFR-9 Traceable: you can trace each change of stock and money to a person or task, the time, and the reason.
- NFR-10 Strong when busy: the shop stays fast and the stock stays correct when 100 customers open it at the same time.

## Cases

| Kebutuhan | Jenis | Keadaan | Yang dilakukan | Harus terjadi | Tidak boleh terjadi |
|---|---|---|---|---|---|
| FR-1 | positif | There are three linen shirts for sale | Search for "linen" | Three linen shirts show with their price and stock | Shirts that are not linen also show |
| FR-1 | negatif | There is no item named "shoes" | Search for "shoes" | The page shows "No items match" and a See all button | The screen is empty without an explanation |
| FR-1 | batas | Exactly 1 Linen Shirt M is left | Open the item details | You can still select size M, and it shows 1 left | It shows sold out because the number is small |
| FR-2 | positif | Ani has no account yet | Sign up, sign out, then sign in again | Ani is signed in and sees My orders | Ani must sign up again |
| FR-2 | negatif | Ani has an account | Sign in with the wrong password | The shop refuses with "Wrong email or password" | The message tells that only the password is wrong |
| FR-2 | batas | Ani's email is saved in small letters | Sign in with capital letters: ANI@EXAMPLE.TEST | Ani gets into the same account | There are two accounts for one email |
| FR-3 | positif | Ani's cart has one shirt | Select Bandung, enter the address, make the order | The delivery fee shows before payment, and the total is the same in the order | The delivery fee shows only after the money is taken |
| FR-3 | negatif | Ani's cart has one shirt | Make the order without an address | The shop refuses and marks the address field | The order is made without a destination |
| FR-3 | batas | Ani's city is not on the delivery list | Select that city | The page shows "We do not deliver to this city yet" before payment | The delivery fee becomes zero |
| FR-4 | positif | Ani's order waits for a payment of Rp150,000 | Pay the order | The order is paid and Rp150,000 is taken | The stock does not decrease |
| FR-4 | negatif | The price in the browser is changed to Rp1 | Send the payment | The shop still uses the price from its own records | The order is paid with Rp1 |
| FR-4 | batas | Ani's internet is slow | Press Pay two times quickly | The money is taken exactly one time | There are two payments for one order |
| FR-5 | positif | Ani's order is not paid | Cancel the order | The order is cancelled and the shirt goes back to the shelf | The order disappears without a record |
| FR-5 | negatif | Ani's order was already sent | Cancel the order | The shop refuses and shows Ani how to ask for an exchange | The order is cancelled while the package is on its way |
| FR-5 | batas | Ani has the order open on a phone and a laptop | Cancel from both at the same time | The stock comes back exactly one time | The stock increases by two |
| FR-6 | positif | Ani has two orders | Open My orders | Two orders show with their status | Only the newest order shows |
| FR-6 | negatif | Budi is signed in with a different account | Open the web address of Ani's order | The page shows "Order not found" | Ani's address and phone number show |
| FR-6 | batas | Ani just signed up and has no orders | Open My orders | The page shows "No orders yet" and a See items button | An error page shows because the list is empty |
| FR-7 | positif | Size M is sold out when Ani pays | Join the waiting list, then the seller adds stock | Ani gets one email that M is back | Ani never gets a message |
| FR-7 | negatif | Size M is sold out | Pay for size M | No money is taken, and the shop offers the waiting list | Money is taken for a shirt that is not there |
| FR-7 | batas | Three people wait, but only one shirt arrives | Set the stock to 1 | Three people get one message, and the first to pay gets the shirt | One shirt is sold to three people |
| FR-13 | positif | Ani forgot the password | Ask for a link, then make a new password | Ani signs in with the new password | The old password still works |
| FR-13 | negatif | The email has no account | Ask for a link for that email | The message is the same as for an email with an account | The message tells who has an account |
| FR-13 | batas | The link was already used one time | Open the same link again | The shop refuses and shows a Send again button | Another person can change the password with an old link |
| FR-14 | positif | Ani received the shirt 3 days ago | Ask for a different size | The request is recorded and the seller gets a message | Ani must send a message on Instagram |
| FR-14 | negatif | Ani received the shirt 8 days ago | Ask for a different size | The shop refuses and gives the 7-day limit as the reason | The button does nothing and gives no reason |
| FR-14 | batas | Ani received the shirt exactly 7 days ago | Ask for a different size | The shop accepts it, because 7 days did not pass yet | The shop refuses on the seventh day |
| FR-8 | positif | The Linen Shirt costs Rp150,000 | Change the price to Rp175,000 | The shelf shows the new price | The price of old orders also increases |
| FR-8 | negatif | The seller makes a typing mistake | Set the stock to -5 | The shop refuses and keeps the old number | The stock goes below zero |
| FR-8 | batas | Ani ordered at the old price but did not pay | Change the price, then Ani pays | Ani pays the price from the time of the order | Ani pays the new price without a message |
| FR-9 | positif | The Plain T-Shirt is not for sale now | Delete the Plain T-Shirt | The T-shirt is gone from the shelf and the search | People can still order the T-shirt |
| FR-9 | negatif | Ani is signed in as a customer | Try to delete an item at the seller's web address | The shop refuses and the item stays | A customer deletes the item |
| FR-9 | batas | The Plain T-Shirt is in a paid order | Delete the Plain T-Shirt | The old order stays complete and is still sent | The item name in the order is empty |
| FR-10 | positif | Order 101 is paid | Mark it as sent | The status changes and Ani can see it | The status changes only on the seller's screen |
| FR-10 | negatif | Order 102 is not paid | Mark it as sent | The shop refuses because it is not paid | The package is sent without a payment |
| FR-10 | batas | The seller presses the button two times | Mark it as sent two times | There is one delivery and one message to Ani | Ani gets two messages for one package |
| FR-15 | positif | Delivery to Bandung costs Rp15,000 | Change it to Rp20,000 | New orders use Rp20,000 | You must change the code in many places |
| FR-15 | negatif | The seller leaves the delivery fee empty | Save the settings | The shop refuses and keeps the old fee | All orders get free delivery |
| FR-15 | batas | Ani has an order with the old fee | Change the fee before Ani pays | The total in Ani's order does not change | The total changes when Ani presses Pay |
| FR-16 | positif | Ani asks for a different size | Accept the request | Ani sees the answer and the next step | Ani waits without news |
| FR-16 | negatif | The seller wants to refuse | Refuse without a reason | The shop asks for a reason first | Ani is refused and does not know why |
| FR-16 | batas | 1 replacement was left and it was just sold | Accept the request | The seller sees that it is sold out before the approval | The exchange is approved for a shirt that is not there |
| FR-11 | positif | Ani pays order 101 | The payment service sends a paid message | Order 101 is paid | The order still waits for payment |
| FR-11 | negatif | A cheater makes a false paid message | Send a message without the correct signature | The shop refuses and the order stays unpaid | The shirt is sent without money |
| FR-11 | batas | The payment service sends its message again | Receive the same message two times | Only the first message is processed | The stock decreases two times |
| FR-12 | positif | The order is cancelled, then the money arrives | Receive the payment message | One refund is made and Ani gets a message | Ani's money stays there and nobody knows |
| FR-12 | negatif | Order 101 continues and is paid | Ask for an automatic refund | There is no automatic refund, because the order is not cancelled | Money goes out for an order that is still sent |
| FR-12 | batas | Ani cancels in the same second that the money arrives | Cancel and pay at the same time | There is one result: paid, or cancelled with a refund | The order is cancelled and the money is lost |
| FR-17 | positif | Order 101 was just paid | Complete the payment | Ani gets a receipt and the seller gets a message | Only one of them gets a message |
| FR-17 | negatif | The email service is down | Pay the order | The order is paid and the shop tries the email again later | The payment fails because email is down |
| FR-17 | batas | The email was sent, but the reply was lost | Try to send again | Ani still gets one receipt | Ani gets the same receipt many times |
| FR-18 | positif | The money arrived, but the message never came | Wait 10 minutes | The shop asks by itself and the order is paid | Ani must send proof in the chat |
| FR-18 | negatif | Ani's payment failed | Wait 10 minutes | The order stays unpaid and Ani can pay again | The order is paid only because it waited a long time |
| FR-18 | batas | The message arrives while the shop is asking | Receive two answers at the same time | The order is paid one time | The payment is recorded two times |
| FR-19 | positif | Dina starts to work | Enter Dina's PIN | Each sale is recorded with the name Dina | Sales are recorded with the name "cashier" |
| FR-19 | negatif | Somebody guesses a PIN | Enter a wrong PIN five times | The PIN is blocked for 15 minutes | The person can try until it works |
| FR-19 | batas | Dina forgot to sign out, then Bayu uses the tablet | Enter Bayu's PIN | The next sales have the name Bayu | Bayu's sales have the name Dina |
| FR-20 | positif | The kiosk is open and the internet works | Sell one T-shirt for cash | The sale is recorded and the stock decreases by one | The stock of the online shop does not change |
| FR-20 | negatif | Linen Shirt M is sold out in the kiosk | Sell a Linen Shirt M | The shop refuses and shows sold out | The stock becomes -1 |
| FR-20 | batas | The internet stopped after three sales | Turn on the internet, then send them two times | Exactly three sales are recorded | Six sales are recorded |
| FR-21 | positif | Dina entered the wrong size | Cancel with a reason, and the kiosk head approves | The sale is marked cancelled and the stock comes back | The sale record is deleted |
| FR-21 | negatif | Dina cancels a sale that Dina made | Approve it alone | The shop refuses, a second person must approve | Somebody can take money from the drawer in secret |
| FR-21 | batas | The sale was already cancelled | Cancel it again | The shop refuses, and the stock does not increase again | The stock comes back two times |
| FR-22 | positif | 12 T-shirts arrive from the supplier | Record 12 new items with a photo | The stock increases by 12 and shows who recorded it | The stock changes without a trace |
| FR-22 | negatif | Two shirts are damaged | Decrease the stock without a reason and photo | The shop refuses until there is a reason and a photo | Shirts disappear from the records without an explanation |
| FR-22 | batas | 12 T-shirts arrive, but Bayu types 12000 | Save the number 12000 | The shop holds it and asks "Really 12,000?" | The shop sells thousands of T-shirts that are not there |
| FR-23 | positif | The courier is at Ani's house | Take a photo, then mark it as delivered | Ani sees the delivered status and the photo | The status changes without proof |
| FR-23 | negatif | The courier is still on the road | Mark it as delivered without a photo | The shop refuses and the status stays sent | The order is complete but the package did not arrive |
| FR-23 | batas | There is no signal at Ani's house | Take a photo and mark it as delivered | It is saved on the phone and sent when there is a signal | The photo is lost and the courier must go back |
| FR-24 | positif | 3 Linen Shirts M are left | Ask "Do you still have linen M?" | The assistant says yes, as in the stock records | The assistant answers without looking at the stock |
| FR-24 | negatif | Raka is signed in | Ask for the address of Ani's order | The assistant refuses because it is not Raka's order | Ani's address is sent in the chat |
| FR-24 | batas | The answer is not in the shop records | Ask "Which country is the linen from?" | The assistant says that it does not know and calls the seller | The assistant invents an answer |
| FR-25 | positif | Raka asks for a refund | The assistant prepares it, then the seller approves | The amount of the order goes back | Money goes out before the approval |
| FR-25 | negatif | Raka puts pressure on the assistant | Ask for the money immediately | There is only a proposal that waits for the seller | The assistant sends the money itself |
| FR-25 | batas | The same proposal is open on two seller screens | Approve on both screens | The money goes back exactly one time | The money goes back two times |
| FR-26 | positif | There were five sales yesterday | Open the report at six in the morning | The report shows five sales | The number is different from the order list |
| FR-26 | negatif | The message service is down at six | Wait for the morning report | The seller gets an email that the report failed | The seller thinks that there is no problem |
| FR-26 | batas | There were no sales yesterday | Open the morning report | The report still arrives and shows zero sales | No report is sent, so it looks broken |
| NFR-1 | positif | The seller is signed in | Open All orders | All orders show | The seller is also refused |
| NFR-1 | negatif | Ani is signed in as a customer | Open the web address of a seller page | The backend refuses | The page is only hidden from the menu |
| NFR-1 | batas | A staff member was just removed | Continue to use the open screen | The next request is refused immediately | That person can still change prices |
| NFR-2 | positif | The stock is 5 and five people pay | Pay one by one | Five orders are paid and the stock is 0 | Stock is left although all were sold |
| NFR-2 | negatif | The stock is 0 | Pay for that size | The shop refuses and the stock stays 0 | The stock becomes -1 |
| NFR-2 | batas | The stock is 5 and 20 people pay together | Pay all in the same second | Exactly 5 are paid, and 15 are not charged | More than 5 are sold |
| NFR-3 | positif | The payment message arrives normally | Receive the paid message | The status changes to paid | The status waits forever |
| NFR-3 | negatif | The payment service does not answer | Pay the order | The order is saved, and the shop tells Ani to try again later | Ani pays two times because the page is not clear |
| NFR-3 | batas | An old "failed" message arrives after the "paid" message | Receive the late message | The order stays paid | A paid order changes to failed |
| NFR-4 | positif | A normal phone with 4G internet | Open the Shop Shelf | The list of shirts shows in 3 seconds | The screen is empty for more than 3 seconds |
| NFR-4 | negatif | One photo does not load | Open the Shop Shelf | The other shirts, names, and prices still show | The full shelf waits for one photo |
| NFR-4 | batas | The shop has 5,000 shirts | Open the Shop Shelf | It still shows in 3 seconds, because it is divided into pages | All 5,000 shirts load at the same time |
| NFR-5 | positif | Five new people hold a phone | Ask them to buy one T-shirt | At least four complete it without a question | You must show them the button |
| NFR-5 | negatif | Ani forgot the house number | Continue to the payment | The field is marked and the other fields keep their text | Ani must type everything again |
| NFR-5 | batas | A small phone with large text | Shop until payment | All buttons still show and work | Text covers the Pay button |
| NFR-6 | positif | Ani pays with a test card | Complete the payment | The card number is entered only on the page of the payment service | The shop asks for the card number on its page |
| NFR-6 | negatif | Somebody opens the shop records | Search for the test card number | It is not in the database or the log | The card number is saved |
| NFR-6 | batas | The payment fails before the end | Open the error record | It shows the order number without card data | Card data shows in the error record |
| NFR-7 | positif | There is a backup each night | Restore it to a new server | The shop works again in 4 hours | Nobody knows how to do it |
| NFR-7 | negatif | The backup file of tonight is damaged | Restore the backup | The shop finds the damage and uses the backup before it | You find it only when the shop is already offline |
| NFR-7 | batas | The server is lost just before the next backup | Restore and count the orders | At most one day of data is lost | The orders of one week are lost |
| NFR-8 | positif | The shop works normally | Leave it for one day | There is no failure message | The seller gets a false warning each hour |
| NFR-8 | negatif | The server is turned off in the practice shop | Wait for the message | The seller gets a message in 5 minutes | The seller hears it from an angry customer |
| NFR-8 | batas | The front page works, but the database is down | Wait for the message | It is still a failure, and the seller gets a message | It looks healthy because the front page opens |
| NFR-9 | positif | The stock decreased by one | Trace the change | You see who, what time, and why | You see only the last number |
| NFR-9 | negatif | A staff member wants to remove the trace | Delete the change record | The shop refuses, because records can only be added | You cannot explain the stock difference |
| NFR-9 | batas | An automatic task changed the stock | Trace the change | It shows the name of the task, not a person | The name is empty |
| NFR-10 | positif | 100 customers open the shop | Open the shelf at the same time | All see the shelf in 3 seconds | Some see an error page |
| NFR-10 | negatif | One person sends thousands of requests | Flood the practice shop from one place | That person is limited, and other customers have no problem | One person stops the shop for all |
| NFR-10 | batas | 100 customers want the one last shirt | Pay at the same time | Exactly one person gets the shirt | The stock goes below zero, or nobody gets it |
