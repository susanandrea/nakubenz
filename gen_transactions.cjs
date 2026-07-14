const fs = require('fs');

const categories = ["Income","Groceries","Shopping","Subscriptions","Utilities","Insurance","Dining","Transport","Cash","Transfers","Housing","Health","Education","Leisure","Fees","Taxes","Investments"];

const merchants = [
  {d:"Salary Payment", m:"Deutsche Maschinenbau GmbH", cat:"Income", type:"credit", method:"SEPA Credit Transfer"},
  {d:"Freelance Invoice Payment", m:"Studio Blau Design", cat:"Income", type:"credit", method:"SEPA Credit Transfer"},
  {d:"ATM Withdrawal", m:"Sparkasse ATM", cat:"Cash", type:"debit", method:"ATM"},
  {d:"POS Purchase", m:"REWE Markt", cat:"Groceries", type:"debit", method:"Girocard"},
  {d:"POS Purchase", m:"EDEKA", cat:"Groceries", type:"debit", method:"Girocard"},
  {d:"Online Shopping", m:"Amazon.de", cat:"Shopping", type:"debit", method:"Visa Debit"},
  {d:"Online Shopping", m:"Zalando", cat:"Shopping", type:"debit", method:"Visa Debit"},
  {d:"Netflix Subscription", m:"Netflix.com", cat:"Subscriptions", type:"debit", method:"Mastercard"},
  {d:"Spotify Subscription", m:"Spotify AB", cat:"Subscriptions", type:"debit", method:"Mastercard"},
  {d:"Electricity Bill", m:"E.ON Energie", cat:"Utilities", type:"debit", method:"SEPA Direct Debit"},
  {d:"Internet Bill", m:"Deutsche Telekom", cat:"Utilities", type:"debit", method:"SEPA Direct Debit"},
  {d:"Insurance Payment", m:"Allianz Versicherung", cat:"Insurance", type:"debit", method:"SEPA Direct Debit"},
  {d:"Restaurant Payment", m:"Ristorante Da Marco", cat:"Dining", type:"debit", method:"Girocard"},
  {d:"Coffee Shop", m:"Einstein Kaffee", cat:"Dining", type:"debit", method:"Visa Debit"},
  {d:"Fuel Station", m:"Shell Tankstelle", cat:"Transport", type:"debit", method:"Girocard"},
  {d:"Transfer Received", m:"Julia Hoffmann", cat:"Transfers", type:"credit", method:"SEPA Credit Transfer"},
  {d:"Transfer Sent", m:"Markus Weber", cat:"Transfers", type:"debit", method:"SEPA Credit Transfer"},
  {d:"Cash Deposit", m:"Branch Deposit", cat:"Cash", type:"credit", method:"Branch"},
  {d:"Cash Withdrawal", m:"Deutsche Bank ATM", cat:"Cash", type:"debit", method:"ATM"},
  {d:"Loan Payment", m:"Nordkreuz Bank Darlehen", cat:"Housing", type:"debit", method:"Standing Order"},
  {d:"Interest Payment", m:"Nordkreuz Bank", cat:"Income", type:"credit", method:"Internal"},
  {d:"Dividend Payment", m:"Xetra Depot", cat:"Investments", type:"credit", method:"Internal"},
  {d:"Tax Payment", m:"Finanzamt Berlin", cat:"Taxes", type:"debit", method:"SEPA Direct Debit"},
  {d:"Airport Payment", m:"Flughafen Frankfurt", cat:"Transport", type:"debit", method:"Mastercard"},
  {d:"Hotel Payment", m:"Hotel Adlon Kempinski", cat:"Leisure", type:"debit", method:"Visa Debit"},
  {d:"Supermarket", m:"Lidl", cat:"Groceries", type:"debit", method:"Girocard"},
  {d:"Supermarket", m:"Aldi Süd", cat:"Groceries", type:"debit", method:"Girocard"},
  {d:"Medical Payment", m:"Praxis Dr. Schneider", cat:"Health", type:"debit", method:"Girocard"},
  {d:"Tuition Fee", m:"Freie Universität Berlin", cat:"Education", type:"debit", method:"SEPA Credit Transfer"},
  {d:"Gym Membership", m:"FitX Studio", cat:"Leisure", type:"debit", method:"SEPA Direct Debit"},
  {d:"Mobile Recharge", m:"Vodafone Deutschland", cat:"Utilities", type:"debit", method:"SEPA Direct Debit"},
  {d:"Parking Fee", m:"APCOA Parking", cat:"Transport", type:"debit", method:"Girocard"},
  {d:"Pharmacy", m:"Apotheke am Markt", cat:"Health", type:"debit", method:"Girocard"},
  {d:"Bakery", m:"Bäckerei Junge", cat:"Dining", type:"debit", method:"Girocard"},
  {d:"Public Transport", m:"BVG Berlin", cat:"Transport", type:"debit", method:"Mastercard"},
  {d:"Book Store", m:"Thalia Buchhandlung", cat:"Shopping", type:"debit", method:"Visa Debit"},
  {d:"Electronics", m:"MediaMarkt", cat:"Shopping", type:"debit", method:"Girocard"},
  {d:"Furniture", m:"IKEA", cat:"Shopping", type:"debit", method:"Girocard"},
  {d:"Account Maintenance Fee", m:"Nordkreuz Bank", cat:"Fees", type:"debit", method:"Internal"},
  {d:"Foreign Transaction Fee", m:"Nordkreuz Bank", cat:"Fees", type:"debit", method:"Internal"},
  {d:"Rent Payment", m:"Hausverwaltung Meyer", cat:"Housing", type:"debit", method:"Standing Order"},
  {d:"Water Bill", m:"Berliner Wasserbetriebe", cat:"Utilities", type:"debit", method:"SEPA Direct Debit"},
  {d:"Streaming Service", m:"Disney+", cat:"Subscriptions", type:"debit", method:"Mastercard"},
  {d:"Cinema Tickets", m:"CinemaxX", cat:"Leisure", type:"debit", method:"Girocard"},
  {d:"Investment Purchase", m:"Xetra Depot", cat:"Investments", type:"debit", method:"Internal"},
  {d:"Investment Sale Proceeds", m:"Xetra Depot", cat:"Investments", type:"credit", method:"Internal"},
  {d:"Cashback Reward", m:"Nordkreuz Bank", cat:"Income", type:"credit", method:"Internal"},
  {d:"Child Benefit", m:"Familienkasse", cat:"Income", type:"credit", method:"SEPA Credit Transfer"},
  {d:"Hairdresser", m:"Friseursalon Klier", cat:"Leisure", type:"debit", method:"Girocard"},
  {d:"Vet Payment", m:"Tierarztpraxis Nord", cat:"Health", type:"debit", method:"Girocard"},
];

const locations = ["Berlin, DE","Munich, DE","Hamburg, DE","Frankfurt, DE","Cologne, DE","Stuttgart, DE","Düsseldorf, DE","Leipzig, DE","Online","Bremen, DE"];
const currencies = ["EUR"];
const statuses = ["Completed","Completed","Completed","Completed","Pending","Failed"];

function pad(n){return n.toString().padStart(2,'0')}
function randomDate(daysBack){
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random()*daysBack));
  d.setHours(6+Math.floor(Math.random()*16), Math.floor(Math.random()*60), 0, 0);
  return d;
}
function refNumber(){
  return 'REF' + Math.random().toString(36).slice(2,10).toUpperCase();
}
function ibanLike(){
  return 'DE' + Math.floor(10+Math.random()*89) + ' ' + Array.from({length:5},()=>Math.floor(1000+Math.random()*9000)).join(' ');
}

let balance = 18450.32;
const txs = [];
const N = 130;

// generate sorted by date descending after creation
const rows = [];
for(let i=0;i<N;i++){
  const src = merchants[Math.floor(Math.random()*merchants.length)];
  const date = randomDate(180);
  let amount;
  if(src.cat === "Income") amount = +(800 + Math.random()*3200).toFixed(2);
  else if(src.cat === "Housing") amount = +(400 + Math.random()*950).toFixed(2);
  else if(src.cat === "Investments") amount = +(50 + Math.random()*2500).toFixed(2);
  else if(src.cat === "Transfers") amount = +(20 + Math.random()*1200).toFixed(2);
  else amount = +(2 + Math.random()*180).toFixed(2);

  rows.push({ src, date, amount });
}

rows.sort((a,b) => b.date - a.date);

// walk backward in time to compute realistic running balance: process oldest first
const rowsAsc = [...rows].sort((a,b)=>a.date-b.date);
let runningBalance = 6200.00;
const balanceMap = new Map();
rowsAsc.forEach((r,idx) => {
  const signedAmount = r.src.type === 'credit' ? r.amount : -r.amount;
  runningBalance = +(runningBalance + signedAmount).toFixed(2);
  balanceMap.set(r, runningBalance);
});

rows.forEach((r, idx) => {
  const id = 'TXN' + (100000 + N - idx);
  const status = statuses[Math.floor(Math.random()*statuses.length)];
  const bAfter = balanceMap.get(r);
  txs.push({
    id,
    date: `${r.date.getFullYear()}-${pad(r.date.getMonth()+1)}-${pad(r.date.getDate())}`,
    time: `${pad(r.date.getHours())}:${pad(r.date.getMinutes())}`,
    description: r.src.d,
    merchant: r.src.m,
    sender: r.src.type === 'credit' ? r.src.m : 'Anna Bergmann (Checking Account)',
    receiver: r.src.type === 'credit' ? 'Anna Bergmann (Checking Account)' : r.src.m,
    referenceNumber: refNumber(),
    category: r.src.cat,
    amount: r.amount,
    currency: 'EUR',
    balanceAfter: bAfter,
    type: r.src.type,
    status,
    paymentMethod: r.src.method,
    location: locations[Math.floor(Math.random()*locations.length)],
  });
});

fs.writeFileSync('/home/claude/bankapp/src/data/transactions.json', JSON.stringify(txs, null, 2));
console.log('Generated', txs.length, 'transactions');
