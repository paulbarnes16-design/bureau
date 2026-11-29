/**
 * Help text for the "?" next to each field label, keyed by the label.
 * One or two plain sentences each. Edit here; every calculator picks it up.
 */
export const FIELD_HELP: Record<string, string> = {
  // Compound interest
  'Initial Investment': 'How much money you are looking to invest right from the start.',
  'Interest rate': 'The yearly rate your money grows by, before tax and fees.',
  'Compound frequency': 'How often interest is added to your balance. The more often, the faster it grows.',
  'Compound duration': 'How long you leave the money to grow.',
  'Additional contributions (optional)': 'Money you add regularly on top of your starting amount.',
  'Additional contributions frequency': 'How often you make those extra payments.',
  'Inflation rate': 'How fast prices rise each year. We use it to show what your money will be worth in today’s terms.',
  'Tax-free interest amount': 'Interest you can earn each year before tax is due, such as your Personal Savings Allowance: £1,000 for basic-rate taxpayers, £500 for higher-rate.',
  'Tax rate on interest': 'The income tax rate you pay on interest above your tax-free amount.',
  'Management fee %': 'The yearly fee your platform or fund charges, as a percentage of your balance.',
  'Annual increase in contributions %': 'How much you raise your regular payments each year, for example in line with pay rises.',
  'Withdrawals (optional)': 'Money you take out regularly, which reduces the balance that keeps growing.',

  // Mortgage and loan
  'Property price': 'The price of the home you are buying.',
  'Price or amount to borrow': 'The price of what you are buying, or the amount you want to borrow.',
  'Deposit': 'The cash you put down. The rest is your mortgage.',
  'Deposit or part-exchange (optional)': 'Cash or a trade-in that reduces how much you need to borrow.',
  'Mortgage term': 'How many years you will take to pay the mortgage off. 25 to 35 years is common.',
  'Loan term': 'How long you will take to repay the loan.',
  'Interest rate (APR)': 'The yearly cost of the loan including fees, as quoted by the lender.',
  'Repayment type': 'Repayment pays off the loan as you go. Interest-only keeps the loan the same, and you repay it at the end.',
  'Monthly overpayment (optional)': 'Extra you pay each month on top of your normal payment. Most lenders allow up to 10% of the balance a year without a fee.',

  // Pension
  'Your age': 'How old you are today.',
  'Retirement age': 'The age you plan to start taking your pension. You can usually take a private pension from 55, rising to 57 in April 2028.',
  'Current pension pot': 'The total value of your pensions today. Your provider’s app or yearly statement shows it.',
  'You pay in each month': 'What you pay into your pension each month, before tax relief.',
  'Employer pays in each month': 'What your employer adds to your pension each month.',
  'Investment growth per year': 'The yearly return you expect from your investments, before fees.',
  'Annual fees': 'The yearly charge on your pension, as a percentage of the pot.',
  'Pension pot at retirement': 'How much you will have in your pension when you start taking an income.',
  'Income from age': 'The age you start taking money from your pot.',
  'Make it last until': 'The age you want your money to last to.',

  // ISA
  'Cash ISA balance': 'How much you have in cash ISAs today.',
  'Stocks & shares ISA balance': 'How much you have in stocks and shares ISAs today.',
  'Pay into cash ISA each month': 'What you add to your cash ISA each month. Your total ISA allowance is £20,000 a year.',
  'Pay into stocks & shares ISA each month': 'What you add to your stocks and shares ISA each month. Your total ISA allowance is £20,000 a year.',
  'Cash ISA rate': 'The interest rate on your cash ISA.',
  'Shares growth': 'The yearly return you expect from your stocks and shares ISA, before fees.',
  'Stocks & shares fees per year': 'Platform and fund fees, as a yearly percentage of your balance.',
  'Time': 'How many years to look ahead.',
  'Income tax band': 'Your income tax band. It sets the tax you would pay on interest outside an ISA. Tax on savings interest rises to 24%, 44% or 49% from April 2027.',

  // Mixed income
  'Salary from your PAYE job': 'Your yearly salary from your employer, before tax, for the 2026/27 tax year.',
  'Company profit before paying yourself': 'Your company’s income minus business costs this year, before your salary, dividends or pension.',
  'How much to take out': 'All takes this year’s profit out. Basic rate keeps your income in the basic-rate band. Under £100k keeps it below £100,000, so you keep your full Personal Allowance.',
  'Company pension contribution': 'Pension your company pays for you, free of income tax and National Insurance. It counts as a business cost, so it reduces corporation tax.',
  'Profits kept from earlier years': 'Profit left in the company from earlier years, after corporation tax. It can be paid out as dividends.',
}
