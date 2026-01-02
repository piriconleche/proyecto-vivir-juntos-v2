import React, { useState } from 'react';
import { IncomeData, FixedExpense, InvestmentData, Bonus, JointGoal } from './types';
import { IncomeModule } from './components/IncomeModule';
import { ExpensesModule } from './components/ExpensesModule';
import { HousingModule } from './components/HousingModule';
import { BonusesModule } from './components/BonusesModule';
import { InvestmentModule } from './components/InvestmentModule';
import { SummaryDashboard } from './components/SummaryDashboard';
import { formatCurrency } from './utils/currency';
import { HeartHandshake } from 'lucide-react';

const App: React.FC = () => {
  // 1. STATE: Income
  const [alvaroIncome, setAlvaroIncome] = useState<IncomeData>({
    netSalary: 18346,
    groceryVouchers: 1600,
    otherVouchers: 5000
  });
  const [rebecaIncome, setRebecaIncome] = useState<IncomeData>({
    netSalary: 19360,
    groceryVouchers: 2916,
    otherVouchers: 0
  });

  // 2. STATE: Expenses
  const [expenses, setExpenses] = useState<FixedExpense[]>([
    { id: '1', name: 'Mensualidad Coche', amount: 3000, owner: 'Rebeca' },
    { id: '3', name: 'Tidal', amount: 115, owner: 'Alvaro' },
    { id: '4', name: 'Youtube Premium', amount: 159, owner: 'Alvaro' },
    { id: '6', name: 'Playstation', amount: 161.74, owner: 'Alvaro' },
    { id: '7', name: 'Mercado Libre', amount: 99, owner: 'Alvaro' },
    { id: '8', name: 'Rappi Prime', amount: 109, owner: 'Alvaro' },
    { id: '9', name: 'Gym', amount: 399, owner: 'Alvaro' }
  ]);
  
  // 2.1 STATE: Pocket Money (Updated Defaults to 750)
  const [alvaroPocketMoney, setAlvaroPocketMoney] = useState(750);
  const [rebecaPocketMoney, setRebecaPocketMoney] = useState(750);

  // 3. STATE: Housing
  const [rent, setRent] = useState(17000);
  const [services, setServices] = useState(2000);
  const [splitPercentage, setSplitPercentage] = useState(50);

  // 4. STATE: Bonuses (Updated Defaults: 100% to Investment)
  const [bonuses, setBonuses] = useState<Bonus[]>([
    { id: 'a1', name: 'Aguinaldo', amount: 18000, monthIndex: 11, owner: 'Alvaro', toInvestPercent: 100 },
    { id: 'r1', name: 'Fondo Ahorro Sem 1', amount: 44250, monthIndex: 6, owner: 'Rebeca', toInvestPercent: 100 },
    { id: 'r2', name: 'Fondo Ahorro Sem 2', amount: 44250, monthIndex: 11, owner: 'Rebeca', toInvestPercent: 100 },
    { id: 'r3', name: 'Aguinaldo', amount: 14000, monthIndex: 11, owner: 'Rebeca', toInvestPercent: 100 },
    { id: 'r4', name: 'Bono Flexible', amount: 14000, monthIndex: 9, owner: 'Rebeca', isFlexible: true, toInvestPercent: 100 },
  ]);

  // 5. STATE: Investments (Updated with exact baseline)
  const [alvaroInvest, setAlvaroInvest] = useState<InvestmentData>({ capital: 447596.36, rate: 7.5 });
  const [rebecaInvest, setRebecaInvest] = useState<InvestmentData>({ capital: 238103.19, rate: 7.5 });

  // 6. STATE: Allocation Strategy (Monthly Savings)
  const [savingsAllocation, setSavingsAllocation] = useState<{alvaro: number, rebeca: number}>({
    alvaro: 50, 
    rebeca: 50
  });

  // 7. STATE: Joint Goals (Percentages)
  const [jointGoals, setJointGoals] = useState<JointGoal[]>([
    { id: '1', name: 'Viajes / Vacaciones', percentage: 100, currentSavingsAlvaro: 0, currentSavingsRebeca: 0 },
  ]);


  // --- CALCULATIONS ---

  // Housing Split
  const totalHousing = rent + services;
  const housingAlvaro = totalHousing * (splitPercentage / 100);
  const housingRebeca = totalHousing * ((100 - splitPercentage) / 100);

  // Fixed Expenses
  const expensesAlvaroFixed = expenses.filter(e => e.owner === 'Alvaro').reduce((a, b) => a + b.amount, 0);
  const expensesRebecaFixed = expenses.filter(e => e.owner === 'Rebeca').reduce((a, b) => a + b.amount, 0);
  const expensesShared = expenses.filter(e => e.owner === 'Compartido').reduce((a, b) => a + b.amount, 0);
  
  const sharedAlvaro = expensesShared * (splitPercentage / 100);
  const sharedRebeca = expensesShared * ((100 - splitPercentage) / 100);

  const totalExpensesAlvaro = expensesAlvaroFixed + sharedAlvaro + alvaroPocketMoney;
  const totalExpensesRebeca = expensesRebecaFixed + sharedRebeca + rebecaPocketMoney;

  // Liquidity
  const liquidityAlvaro = Math.max(0, alvaroIncome.netSalary - housingAlvaro - totalExpensesAlvaro);
  const liquidityRebeca = Math.max(0, rebecaIncome.netSalary - housingRebeca - totalExpensesRebeca);

  // Allocation Logic (Monthly)
  const alvaroToPortfolio = liquidityAlvaro * (savingsAllocation.alvaro / 100);
  const alvaroToJoint = liquidityAlvaro * ((100 - savingsAllocation.alvaro) / 100);

  const rebecaToPortfolio = liquidityRebeca * (savingsAllocation.rebeca / 100);
  const rebecaToJoint = liquidityRebeca * ((100 - savingsAllocation.rebeca) / 100);

  // Bonus Injections & Joint Allocations
  const calculateBonusInjections = (person: 'Alvaro' | 'Rebeca') => {
    const injections = Array(12).fill(0);
    bonuses.filter(b => b.owner === person).forEach(b => {
      // Amount going to investment
      const amountToInvest = b.amount * (b.toInvestPercent / 100);
      injections[b.monthIndex] += amountToInvest;
    });
    return injections;
  };

  const calculateBonusToJoint = (person: 'Alvaro' | 'Rebeca') => {
    return bonuses.filter(b => b.owner === person).reduce((acc, b) => {
      const amountToJoint = b.amount * ((100 - b.toInvestPercent) / 100);
      return acc + amountToJoint;
    }, 0);
  };
  
  const calculateTotalBonuses = (person: 'Alvaro' | 'Rebeca') => {
    return bonuses.filter(b => b.owner === person).reduce((acc, b) => acc + b.amount, 0);
  };

  const alvaroBonusInjections = calculateBonusInjections('Alvaro');
  const rebecaBonusInjections = calculateBonusInjections('Rebeca');
  
  const alvaroAnnualBonusToJoint = calculateBonusToJoint('Alvaro');
  const rebecaAnnualBonusToJoint = calculateBonusToJoint('Rebeca');
  
  const alvaroTotalAnnualBonuses = calculateTotalBonuses('Alvaro');
  const rebecaTotalAnnualBonuses = calculateTotalBonuses('Rebeca');

  // Total Funds
  const totalMonthlyToJointFund = alvaroToJoint + rebecaToJoint;
  const totalAnnualBonusToJointFund = alvaroAnnualBonusToJoint + rebecaAnnualBonusToJoint;

  const jointLifeCost = totalHousing + totalExpensesAlvaro + totalExpensesRebeca;

  // Prepare data for summary
  const summaryData = {
    alvaro: {
      income: alvaroIncome.netSalary,
      housing: housingAlvaro,
      fixed: expensesAlvaroFixed + sharedAlvaro,
      pocket: alvaroPocketMoney,
      savings: liquidityAlvaro,
      toPortfolio: alvaroToPortfolio,
      toJoint: alvaroToJoint,
      annualBonusToJoint: alvaroAnnualBonusToJoint,
      totalBonuses: alvaroTotalAnnualBonuses
    },
    rebeca: {
      income: rebecaIncome.netSalary,
      housing: housingRebeca,
      fixed: expensesRebecaFixed + sharedRebeca,
      pocket: rebecaPocketMoney,
      savings: liquidityRebeca,
      toPortfolio: rebecaToPortfolio,
      toJoint: rebecaToJoint,
      annualBonusToJoint: rebecaAnnualBonusToJoint,
      totalBonuses: rebecaTotalAnnualBonuses
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <header className="flex items-center gap-3 mb-8">
        <div className="bg-slate-900 text-white p-3 rounded-xl">
          <HeartHandshake size={32} />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Calculadora Finanzas en Pareja</h1>
          <p className="text-slate-500">Planeación estratégica: Álvaro & Rebeca</p>
        </div>
      </header>
      
      {/* FINAL SUMMARY DASHBOARD (Moved to Top) */}
      <SummaryDashboard 
        data={summaryData} 
        savingsAllocation={savingsAllocation}
        setSavingsAllocation={setSavingsAllocation}
        totalMonthlyJointFund={totalMonthlyToJointFund}
        totalAnnualBonusToJointFund={totalAnnualBonusToJointFund}
        jointGoals={jointGoals}
        setJointGoals={setJointGoals}
        // Investment Props
        alvaroInvestData={alvaroInvest}
        rebecaInvestData={rebecaInvest}
        setAlvaroInvest={setAlvaroInvest}
        setRebecaInvest={setRebecaInvest}
      />

      {/* Basic Metrics (Mini Dashboard) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 text-center">
          <div className="text-sm font-medium text-slate-500 mb-1">Costo de Vida Conjunto</div>
          <div className="text-3xl font-bold text-slate-800">{formatCurrency(jointLifeCost)}</div>
          <div className="text-xs text-slate-400 mt-1">Gasto fijo mensual compartido</div>
        </div>
        <div className={`p-5 rounded-xl shadow-sm border text-center ${liquidityAlvaro > 0 ? 'bg-white border-blue-100' : 'bg-red-50 border-red-200'}`}>
          <div className="text-sm font-bold text-blue-600 mb-1">Liquidez Mensual Álvaro</div>
          <div className={`text-3xl font-bold ${liquidityAlvaro > 0 ? 'text-slate-800' : 'text-red-600'}`}>{formatCurrency(liquidityAlvaro)}</div>
        </div>
        <div className={`p-5 rounded-xl shadow-sm border text-center ${liquidityRebeca > 0 ? 'bg-white border-purple-100' : 'bg-red-50 border-red-200'}`}>
          <div className="text-sm font-bold text-purple-600 mb-1">Liquidez Mensual Rebeca</div>
          <div className={`text-3xl font-bold ${liquidityRebeca > 0 ? 'text-slate-800' : 'text-red-600'}`}>{formatCurrency(liquidityRebeca)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <IncomeModule 
            alvaroIncome={alvaroIncome} setAlvaroIncome={setAlvaroIncome}
            rebecaIncome={rebecaIncome} setRebecaIncome={setRebecaIncome}
          />
          <ExpensesModule 
            expenses={expenses} setExpenses={setExpenses}
            alvaroPocketMoney={alvaroPocketMoney} setAlvaroPocketMoney={setAlvaroPocketMoney}
            rebecaPocketMoney={rebecaPocketMoney} setRebecaPocketMoney={setRebecaPocketMoney}
          />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <HousingModule 
            rent={rent} setRent={setRent}
            services={services} setServices={setServices}
            splitPercentage={splitPercentage} setSplitPercentage={setSplitPercentage}
            alvaroNetIncome={alvaroIncome.netSalary}
            rebecaNetIncome={rebecaIncome.netSalary}
          />
          <BonusesModule 
            bonuses={bonuses} 
            setBonuses={setBonuses}
            monthlyCashFlowAlvaro={alvaroIncome.netSalary - housingAlvaro - totalExpensesAlvaro} 
            monthlyCashFlowRebeca={rebecaIncome.netSalary - housingRebeca - totalExpensesRebeca} 
          />
        </div>
      </div>
      
      {/* Investment Module */}
      <InvestmentModule 
        alvaroInvest={alvaroInvest} setAlvaroInvest={setAlvaroInvest}
        rebecaInvest={rebecaInvest} setRebecaInvest={setRebecaInvest}
        alvaroMonthlyContribution={alvaroToPortfolio}
        rebecaMonthlyContribution={rebecaToPortfolio}
        alvaroBonusInjections={alvaroBonusInjections}
        rebecaBonusInjections={rebecaBonusInjections}
      />

    </div>
  );
};

export default App;