import React, { useState } from 'react';
import { Calculator, Building2, TrendingUp, User, Calendar, DollarSign, Download, Save } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    bank: '',
    investmentType: '',
    amount: '',
    years: ''
  });

  const [result, setResult] = useState(null);
  const [savedData, setSavedData] = useState([]);

  // Bank interest rates by investment type
  const bankRates = {
    'SBI': {
      'SIP': 12.5,
      'FD': 6.8,
      'RD': 6.5,
      'PPF': 7.1,
      'NPS': 10.0,
      'CD': 7.5
    },
    'HDFC': {
      'SIP': 13.2,
      'FD': 7.1,
      'RD': 6.8,
      'PPF': 7.1,
      'NPS': 10.5,
      'CD': 7.8
    },
    'ICICI': {
      'SIP': 12.8,
      'FD': 7.0,
      'RD': 6.7,
      'PPF': 7.1,
      'NPS': 10.2,
      'CD': 7.6
    },
    'Axis Bank': {
      'SIP': 13.0,
      'FD': 7.2,
      'RD': 6.9,
      'PPF': 7.1,
      'NPS': 10.3,
      'CD': 7.7
    },
    'Kotak Mahindra': {
      'SIP': 13.5,
      'FD': 7.3,
      'RD': 7.0,
      'PPF': 7.1,
      'NPS': 10.8,
      'CD': 8.0
    },
    'PNB': {
      'SIP': 12.0,
      'FD': 6.5,
      'RD': 6.2,
      'PPF': 7.1,
      'NPS': 9.8,
      'CD': 7.2
    }
  };

  const investmentTypes = {
    'SIP': 'Systematic Investment Plan',
    'FD': 'Fixed Deposit',
    'RD': 'Recurring Deposit',
    'PPF': 'Public Provident Fund',
    'NPS': 'National Pension System',
    'CD': 'Certificate of Deposit'
  };

  // Senior citizen additional interest rates (60+ years)
  const seniorCitizenBonus = {
    'SIP': 0.0, // No additional rate for SIP
    'FD': 0.5,  // Additional 0.5% for FD
    'RD': 0.5,  // Additional 0.5% for RD
    'PPF': 0.0, // PPF rates are same for all
    'NPS': 0.0, // NPS rates are same for all
    'CD': 0.4   // Additional 0.4% for CD
  };

  // Function to get effective interest rate (including senior citizen bonus)
  const getEffectiveRate = (bank, investmentType, age) => {
    const baseRate = bankRates[bank][investmentType];
    const isSeniorCitizen = age && parseInt(age) >= 60;
    const bonus = isSeniorCitizen ? seniorCitizenBonus[investmentType] : 0;
    return baseRate + bonus;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Function to get age-based investment suggestions
  const getAgeBasedSuggestions = (age) => {
    if (age < 25) {
      return "💡 Young Investor: Consider high-growth investments like SIP for long-term wealth building.";
    } else if (age >= 25 && age < 35) {
      return "💡 Early Career: Mix of SIP and NPS for retirement planning with good growth potential.";
    } else if (age >= 35 && age < 45) {
      return "💡 Mid-Career: Balanced approach with SIP, PPF, and some FD for stability.";
    } else if (age >= 45 && age < 55) {
      return "💡 Pre-Retirement: Focus on safer options like PPF, FD, and RD with moderate SIP.";
    } else {
      return "💡 Senior Citizen: Prioritize secure investments like FD, RD, and PPF for capital preservation.";
    }
  };

  const calculateReturns = () => {
    const { bank, investmentType, amount, years } = formData;
    
    if (!bank || !investmentType || !amount || !years) {
      alert('Please fill all fields');
      return;
    }

    // Parse inputs with proper float handling
    const principal = parseFloat(amount) || 0;
    const annualRate = parseFloat(bankRates[bank][investmentType]) || 0;
    const timePeriod = parseFloat(years) || 0;
    
    // Validate inputs
    if (principal <= 0 || annualRate <= 0 || timePeriod <= 0) {
      alert('Please enter valid positive numbers for amount and years');
      return;
    }
    
    let maturityAmount, totalInvestment, returns;

    // Different calculation methods for different investment types
    switch (investmentType) {
      case 'SIP':
        // SIP calculation: Monthly investment with compound interest
        // Formula: M = P × ({[1 + i]^n – 1} / i) × (1 + i)
        const monthlyAmount = principal;
        const monthlyRate = annualRate / (12 * 100); // Convert annual rate to monthly decimal
        const totalMonths = Math.round(timePeriod * 12);
        
        if (monthlyRate === 0) {
          // If rate is 0, simple multiplication
          maturityAmount = monthlyAmount * totalMonths;
        } else {
          const compoundFactor = Math.pow((1 + monthlyRate), totalMonths);
          maturityAmount = monthlyAmount * (((compoundFactor - 1) / monthlyRate) * (1 + monthlyRate));
        }
        
        totalInvestment = monthlyAmount * totalMonths;
        returns = maturityAmount - totalInvestment;
        break;
        
      case 'RD':
        // Recurring Deposit: Monthly investment with quarterly compounding
        // Formula: M = P × n × (1 + r/4)^(4*t) [simplified quarterly compounding]
        const monthlyRDAmount = principal;
        const quarterlyRate = annualRate / (4 * 100); // Quarterly compounding
        const quarters = Math.round(timePeriod * 4);
        const monthsRD = Math.round(timePeriod * 12);
        
        // RD calculation with quarterly compounding
        let rdMaturity = 0;
        for (let month = 1; month <= monthsRD; month++) {
          const remainingQuarters = Math.floor((monthsRD - month + 1) / 3);
          const compoundedAmount = monthlyRDAmount * Math.pow((1 + quarterlyRate), remainingQuarters);
          rdMaturity += compoundedAmount;
        }
        
        maturityAmount = rdMaturity;
        totalInvestment = monthlyRDAmount * monthsRD;
        returns = maturityAmount - totalInvestment;
        break;
        
      case 'PPF':
        // PPF calculation: Annual investment with annual compounding (15 year lock-in)
        // Formula: M = P × [((1 + r)^n - 1) / r]
        const annualAmount = principal;
        const ppfYears = Math.min(timePeriod, 15); // PPF has 15-year maturity
        const ppfRate = annualRate / 100;
        
        if (ppfRate === 0) {
          maturityAmount = annualAmount * ppfYears;
        } else {
          const ppfCompoundFactor = Math.pow((1 + ppfRate), ppfYears);
          maturityAmount = annualAmount * ((ppfCompoundFactor - 1) / ppfRate);
        }
        
        totalInvestment = annualAmount * ppfYears;
        returns = maturityAmount - totalInvestment;
        break;
        
      case 'FD':
        // Fixed Deposit: Lump sum with quarterly compounding
        // Formula: A = P × (1 + r/4)^(4*t)
        const quarterlyRateFD = annualRate / (4 * 100);
        const quartersFD = timePeriod * 4;
        maturityAmount = principal * Math.pow((1 + quarterlyRateFD), quartersFD);
        totalInvestment = principal;
        returns = maturityAmount - totalInvestment;
        break;
        
      case 'CD':
        // Certificate of Deposit: Lump sum with monthly compounding
        // Formula: A = P × (1 + r/12)^(12*t)
        const monthlyRateCD = annualRate / (12 * 100);
        const monthsCD = timePeriod * 12;
        maturityAmount = principal * Math.pow((1 + monthlyRateCD), monthsCD);
        totalInvestment = principal;
        returns = maturityAmount - totalInvestment;
        break;
        
      case 'NPS':
        // NPS: Market-linked returns with annual compounding (approximate)
        // Formula: A = P × (1 + r)^t
        const npsRate = annualRate / 100;
        maturityAmount = principal * Math.pow((1 + npsRate), timePeriod);
        totalInvestment = principal;
        returns = maturityAmount - totalInvestment;
        break;
        
      default:
        // Default compound interest calculation
        const defaultRate = annualRate / 100;
        maturityAmount = principal * Math.pow((1 + defaultRate), timePeriod);
        totalInvestment = principal;
        returns = maturityAmount - totalInvestment;
    }

    // Round to 2 decimal places for currency accuracy
    setResult({
      interestRate: parseFloat(annualRate.toFixed(2)),
      totalInvestment: parseFloat(totalInvestment.toFixed(2)),
      returns: parseFloat(returns.toFixed(2)),
      maturityAmount: parseFloat(maturityAmount.toFixed(2))
    });
  };

  // Function to save data to memory (for Excel export)
  const saveToMemory = () => {
    if (!result || !formData.name) {
      alert('Please calculate results first and enter your name');
      return;
    }

    const newRecord = {
      timestamp: new Date().toLocaleString(),
      name: formData.name,
      age: formData.age ? parseInt(formData.age) : 'Not specified',
      gender: formData.gender,
      bank: formData.bank,
      investmentType: formData.investmentType,
      investmentFullName: investmentTypes[formData.investmentType],
      amount: parseFloat(formData.amount),
      years: parseFloat(formData.years),
      interestRate: result.interestRate,
      totalInvestment: result.totalInvestment,
      returns: result.returns,
      maturityAmount: result.maturityAmount,
      roi: ((result.returns / result.totalInvestment) * 100).toFixed(1)
    };

    setSavedData(prev => [...prev, newRecord]);
    alert('Data saved! You can now export to Excel.');
  };

  // Function to export data to Excel
  const exportToExcel = () => {
    if (savedData.length === 0) {
      alert('No data to export. Please save some calculations first.');
      return;
    }

    // Prepare data for Excel
    const excelData = savedData.map((record, index) => ({
      'Sr. No.': index + 1,
      'Date & Time': record.timestamp,
      'Name': record.name,
      'Age': record.age,
      'Gender': record.gender,
      'Bank': record.bank,
      'Investment Type': record.investmentType,
      'Investment Description': record.investmentFullName,
      'Amount (₹)': record.amount,
      'Years': record.years,
      'Interest Rate (%)': record.interestRate,
      'Total Investment (₹)': record.totalInvestment,
      'Returns (₹)': record.returns,
      'Maturity Amount (₹)': record.maturityAmount,
      'ROI (%)': record.roi
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const colWidths = [
      { wch: 8 },   // Sr. No.
      { wch: 20 },  // Date & Time
      { wch: 20 },  // Name
      { wch: 8 },   // Age
      { wch: 10 },  // Gender
      { wch: 15 },  // Bank
      { wch: 12 },  // Investment Type
      { wch: 25 },  // Investment Description
      { wch: 12 },  // Amount
      { wch: 8 },   // Years
      { wch: 12 },  // Interest Rate
      { wch: 15 },  // Total Investment
      { wch: 15 },  // Returns
      { wch: 15 },  // Maturity Amount
      { wch: 10 }   // ROI
    ];
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Investment Calculations');

    // Generate Excel file buffer
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

    // Create blob and save file
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(data, `Bank_Interest_Calculations_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const formatCurrency = (amount) => {
    // Handle undefined or null values
    if (!amount && amount !== 0) return '₹0';
    
    // Format with proper decimal places
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img 
              src="logo.png.png" 
              alt="Bank Interest Calculator Logo" 
              className="h-16 w-auto mr-4"
            />
          </div>
          <p className="text-gray-600 text-lg">Calculate returns on various investment options across different banks</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Input Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <User className="w-6 h-6 mr-2 text-indigo-600" />
              Investment Details
            </h2>

            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>

              {/* Age */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your age"
                  min="18"
                  max="100"
                />
                {formData.age && (
                  <p className="mt-2 text-sm text-blue-600 bg-blue-50 p-2 rounded">
                    {getAgeBasedSuggestions(parseInt(formData.age))}
                  </p>
                )}
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Bank */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bank</label>
                <select
                  name="bank"
                  value={formData.bank}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Select Bank</option>
                  {Object.keys(bankRates).map(bank => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
              </div>

              {/* Investment Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Investment Type</label>
                <select
                  name="investmentType"
                  value={formData.investmentType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Select Investment Type</option>
                  {Object.entries(investmentTypes).map(([key, value]) => (
                    <option key={key} value={key}>{key} - {value}</option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹) {formData.investmentType === 'SIP' || formData.investmentType === 'RD' ? '(Monthly)' : formData.investmentType === 'PPF' ? '(Annual)' : '(One-time)'}
                </label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter amount (e.g., 5000.50)"
                  step="0.01"
                  min="0"
                />
              </div>

              {/* Years */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Investment Period (Years) 
                  {formData.investmentType === 'PPF' && <span className="text-sm text-red-600 ml-1">(Max 15 years for PPF)</span>}
                </label>
                <input
                  type="number"
                  name="years"
                  value={formData.years}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter number of years (e.g., 5.5)"
                  step="0.1"
                  min="0.1"
                  max={formData.investmentType === 'PPF' ? 15 : 50}
                />
              </div>

              {/* Calculate Button */}
              <button
                onClick={calculateReturns}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 flex items-center justify-center mb-4"
              >
                <Calculator className="w-5 h-5 mr-2" />
                Calculate Returns
              </button>

              {/* Save Data Button */}
              {result && (
                <button
                  onClick={saveToMemory}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300 flex items-center justify-center mb-4"
                >
                  <Save className="w-5 h-5 mr-2" />
                  Save Data
                </button>
              )}

              {/* Export to Excel Button */}
              {savedData.length > 0 && (
                <button
                  onClick={exportToExcel}
                  className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-orange-700 hover:to-red-700 transition-all duration-300 flex items-center justify-center"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Export to Excel ({savedData.length} records)
                </button>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-green-600" />
              Investment Summary
            </h2>

            {result ? (
              <div className="space-y-6">
                {/* Personal Info */}
                {formData.name && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      Investor Details
                    </h3>
                    <p className="text-gray-600">Name: <span className="font-medium text-gray-800">{formData.name}</span></p>
                    {formData.age && (
                      <p className="text-gray-600">Age: <span className="font-medium text-gray-800">{formData.age} years</span></p>
                    )}
                    <p className="text-gray-600">Gender: <span className="font-medium text-gray-800 capitalize">{formData.gender}</span></p>
                  </div>
                )}

                {/* Investment Details */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                    <Building2 className="w-4 h-4 mr-1" />
                    Investment Details
                  </h3>
                  <p className="text-gray-600">Bank: <span className="font-medium text-blue-800">{formData.bank}</span></p>
                  <p className="text-gray-600">Type: <span className="font-medium text-blue-800">{formData.investmentType} - {investmentTypes[formData.investmentType]}</span></p>
                  <p className="text-gray-600">Interest Rate: <span className="font-medium text-blue-800">{result.interestRate}% p.a.</span></p>
                  <p className="text-gray-600">Period: <span className="font-medium text-blue-800">{formData.years} years</span></p>
                </div>

                {/* Financial Results */}
                <div className="space-y-4">
                  <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Total Investment</span>
                      <span className="text-xl font-bold text-green-600">{formatCurrency(result.totalInvestment)}</span>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Total Returns</span>
                      <span className="text-xl font-bold text-blue-600">{formatCurrency(result.returns)}</span>
                    </div>
                  </div>

                  <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Maturity Amount</span>
                      <span className="text-2xl font-bold text-purple-600">{formatCurrency(result.maturityAmount)}</span>
                    </div>
                  </div>
                </div>

                {/* ROI */}
                <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-4">
                  <div className="text-center">
                    <p className="text-gray-600">Return on Investment</p>
                    <p className="text-3xl font-bold text-green-600">
                      {((result.returns / result.totalInvestment) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* Data Status */}
                {savedData.length > 0 && (
                  <div className="bg-yellow-50 rounded-lg p-4 border-l-4 border-yellow-500">
                    <div className="text-center">
                      <p className="text-yellow-700 font-medium">📊 {savedData.length} calculation(s) saved</p>
                      <p className="text-yellow-600 text-sm">Ready for Excel export</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                <Calculator className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Fill in the form and click calculate to see your investment returns</p>
              </div>
            )}
          </div>
        </div>

        {/* Current Interest Rates Table */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <DollarSign className="w-6 h-6 mr-2 text-green-600" />
            Current Interest Rates (% p.a.)
          </h2>
          
          <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-amber-800 font-medium">
              🎉 Senior Citizens (60+ years) get additional interest rates:
            </p>
            <p className="text-amber-700 text-sm mt-1">
              Fixed Deposits & Recurring Deposits: +0.5% | Certificate of Deposits: +0.4%
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-semibold text-gray-800">Bank</th>
                  {Object.keys(investmentTypes).map(type => (
                    <th key={type} className="px-4 py-3 text-center font-semibold text-gray-800">{type}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(bankRates).map(([bank, rates]) => (
                  <tr key={bank} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{bank}</td>
                    {Object.keys(investmentTypes).map(type => (
                      <td key={type} className="px-4 py-3 text-center text-gray-600">
                        {rates[type]}%
                        {seniorCitizenBonus[type] > 0 && (
                          <span className="block text-xs text-green-600">
                            (+{seniorCitizenBonus[type]}% for 60+)
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <p className="text-gray-600 text-lg font-medium">
              Made by Shela Gang 🧣
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;