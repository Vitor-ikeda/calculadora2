"use client";

import { useState, useEffect } from 'react';

export default function Calculator() {
  const [activeTab, setActiveTab] = useState('standard'); // 'standard' or 'financial'

  // --- STANDARD CALCULATOR STATE ---
  const [current, setCurrent] = useState('0');
  const [equation, setEquation] = useState('');
  const [prev, setPrev] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  // --- FINANCIAL CALCULATOR STATE ---
  const [finType, setFinType] = useState('juros-compostos'); // 'juros-compostos' or 'emprestimo'
  const [capital, setCapital] = useState('');
  const [taxa, setTaxa] = useState('');
  const [tempo, setTempo] = useState('');
  const [aporte, setAporte] = useState('');
  const [finResult, setFinResult] = useState(null);

  // --- STANDARD LOGIC ---
  const formatNumber = (num) => {
    if (num === null || num === undefined) return '';
    const n = Number(num);
    if (isNaN(n)) return 'Erro';
    if (Math.abs(n) >= 1e10 || (Math.abs(n) < 1e-7 && n !== 0)) return n.toExponential(4);
    if (typeof num === 'string' && num.endsWith('.')) return num;
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 8 }).format(n);
  };

  const calculate = (a, b, op) => {
    const num1 = parseFloat(a);
    const num2 = parseFloat(b);
    if (isNaN(num1) || isNaN(num2)) return b;
    switch (op) {
      case '+': return (num1 + num2).toString();
      case '-': return (num1 - num2).toString();
      case '×': return (num1 * num2).toString();
      case '÷': return num2 === 0 ? 'Erro' : (num1 / num2).toString();
      case '%': return (num1 * (num2 / 100)).toString();
      default: return b;
    }
  };

  const inputDigit = (digit) => {
    if (waitingForNewValue) {
      setCurrent(digit);
      setWaitingForNewValue(false);
    } else {
      setCurrent(current === '0' ? digit : current + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForNewValue) {
      setCurrent('0.');
      setWaitingForNewValue(false);
      return;
    }
    if (!current.includes('.')) {
      setCurrent(current + '.');
    }
  };

  const handleOperator = (nextOperator) => {
    if (operator && waitingForNewValue) {
      setOperator(nextOperator);
      setEquation(equation.slice(0, -1) + nextOperator);
      return;
    }
    if (prev == null) {
      setPrev(current);
      setEquation(`${current} ${nextOperator}`);
    } else if (operator) {
      const result = calculate(prev, current, operator);
      setCurrent(result);
      setPrev(result);
      setEquation(`${result} ${nextOperator}`);
    }
    setWaitingForNewValue(true);
    setOperator(nextOperator);
  };

  const handleEquals = () => {
    if (!operator || prev == null) return;
    const result = calculate(prev, current, operator);
    setCurrent(result);
    setPrev(null);
    setOperator(null);
    setEquation('');
    setWaitingForNewValue(true);
  };

  const clear = () => {
    setCurrent('0');
    setPrev(null);
    setOperator(null);
    setEquation('');
    setWaitingForNewValue(false);
  };

  const toggleSign = () => {
    setCurrent((parseFloat(current) * -1).toString());
  };

  const percentage = () => {
    setCurrent((parseFloat(current) / 100).toString());
  };

  const deleteLast = () => {
    if (waitingForNewValue) return;
    setCurrent(current.length > 1 ? current.slice(0, -1) : '0');
  };

  // Keyboard support for standard calc
  useEffect(() => {
    if (activeTab !== 'standard') return;
    const handleKeyDown = (e) => {
      const { key } = e;
      if (/\d/.test(key)) inputDigit(key);
      else if (key === '+' || key === '-') handleOperator(key);
      else if (key === '*' || key === 'x') handleOperator('×');
      else if (key === '/') { e.preventDefault(); handleOperator('÷'); }
      else if (key === 'Enter' || key === '=') { e.preventDefault(); handleEquals(); }
      else if (key === 'Escape') clear();
      else if (key === 'Backspace') deleteLast();
      else if (key === '.' || key === ',') inputDecimal();
      else if (key === '%') percentage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [current, equation, prev, operator, waitingForNewValue, activeTab]);

  // --- FINANCIAL LOGIC ---
  const calculateFinancial = () => {
    const p = parseFloat(capital) || 0;
    const r = (parseFloat(taxa) || 0) / 100;
    const t = parseFloat(tempo) || 0;
    const pmt = parseFloat(aporte) || 0;

    if (p === 0 && pmt === 0) return;

    if (finType === 'juros-compostos') {
      const amountPrincipal = p * Math.pow((1 + r), t);
      const amountPMT = r === 0 ? pmt * t : pmt * ((Math.pow((1 + r), t) - 1) / r);
      const total = amountPrincipal + amountPMT;
      const investido = p + (pmt * t);
      
      setFinResult({
        total: total,
        investido: investido,
        rendimento: total - investido
      });
    } else if (finType === 'emprestimo') {
      if (r === 0) {
        const pmtVal = p / (t || 1);
        setFinResult({
          parcela: pmtVal,
          total: p,
          juros: 0
        });
        return;
      }
      const pmtVal = p * (r * Math.pow(1+r, t)) / (Math.pow(1+r, t) - 1);
      const total = pmtVal * t;
      
      setFinResult({
        parcela: pmtVal,
        total: total,
        juros: total - p
      });
    }
  };

  const clearFinancial = () => {
    setCapital('');
    setTaxa('');
    setTempo('');
    setAporte('');
    setFinResult(null);
  };

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="app-wrapper">
      <div className="tabs">
        <button 
          className={activeTab === 'standard' ? 'tab active' : 'tab'} 
          onClick={() => setActiveTab('standard')}
        >
          Padrão
        </button>
        <button 
          className={activeTab === 'financial' ? 'tab active' : 'tab'} 
          onClick={() => setActiveTab('financial')}
        >
          Financeira
        </button>
      </div>

      <div className={`calculator-container ${activeTab === 'financial' ? 'financial-mode' : ''}`}>
        
        {/* --- STANDARD CALCULATOR UI --- */}
        {activeTab === 'standard' && (
          <>
            <div className="display-section">
              <div className="equation">{equation}</div>
              <div className="current-value">
                {current === 'Erro' ? 'Erro' : formatNumber(current)}
              </div>
            </div>
            
            <div className="keypad">
              <button className="btn btn-action" onClick={clear}>AC</button>
              <button className="btn btn-action" onClick={toggleSign}>+/-</button>
              <button className="btn btn-action" onClick={percentage}>%</button>
              <button className="btn btn-operator" onClick={() => handleOperator('÷')}>÷</button>

              <button className="btn" onClick={() => inputDigit('7')}>7</button>
              <button className="btn" onClick={() => inputDigit('8')}>8</button>
              <button className="btn" onClick={() => inputDigit('9')}>9</button>
              <button className="btn btn-operator" onClick={() => handleOperator('×')}>×</button>

              <button className="btn" onClick={() => inputDigit('4')}>4</button>
              <button className="btn" onClick={() => inputDigit('5')}>5</button>
              <button className="btn" onClick={() => inputDigit('6')}>6</button>
              <button className="btn btn-operator" onClick={() => handleOperator('-')}>-</button>

              <button className="btn" onClick={() => inputDigit('1')}>1</button>
              <button className="btn" onClick={() => inputDigit('2')}>2</button>
              <button className="btn" onClick={() => inputDigit('3')}>3</button>
              <button className="btn btn-operator" onClick={() => handleOperator('+')}>+</button>

              <button className="btn btn-zero" onClick={() => inputDigit('0')}>0</button>
              <button className="btn" onClick={inputDecimal}>,</button>
              <button className="btn btn-equals" onClick={handleEquals}>=</button>
            </div>
          </>
        )}

        {/* --- FINANCIAL CALCULATOR UI --- */}
        {activeTab === 'financial' && (
          <div className="financial-section">
            <div className="fin-type-selector">
              <select value={finType} onChange={(e) => { setFinType(e.target.value); setFinResult(null); }}>
                <option value="juros-compostos">Juros Compostos</option>
                <option value="emprestimo">Empréstimo/Financiamento</option>
              </select>
            </div>

            <div className="fin-form">
              <div className="fin-group">
                <label>{finType === 'juros-compostos' ? 'Valor Inicial (R$)' : 'Valor do Empréstimo (R$)'}</label>
                <input type="number" placeholder="0.00" value={capital} onChange={(e) => setCapital(e.target.value)} />
              </div>
              
              {finType === 'juros-compostos' && (
                <div className="fin-group">
                  <label>Aporte Mensal (R$)</label>
                  <input type="number" placeholder="0.00" value={aporte} onChange={(e) => setAporte(e.target.value)} />
                </div>
              )}

              <div className="fin-group">
                <label>Taxa de Juros Mensal (%)</label>
                <input type="number" placeholder="0.00" step="0.01" value={taxa} onChange={(e) => setTaxa(e.target.value)} />
              </div>

              <div className="fin-group">
                <label>Período (Meses)</label>
                <input type="number" placeholder="0" value={tempo} onChange={(e) => setTempo(e.target.value)} />
              </div>

              <div className="fin-actions">
                <button className="btn btn-action" onClick={clearFinancial}>Limpar</button>
                <button className="btn btn-equals fin-calc-btn" onClick={calculateFinancial}>Calcular</button>
              </div>
            </div>

            {finResult && (
              <div className="fin-results slide-up">
                {finType === 'juros-compostos' ? (
                  <>
                    <div className="result-item">
                      <span>Valor Total Final:</span>
                      <strong className="text-primary">{formatCurrency(finResult.total)}</strong>
                    </div>
                    <div className="result-item">
                      <span>Total Investido:</span>
                      <strong>{formatCurrency(finResult.investido)}</strong>
                    </div>
                    <div className="result-item">
                      <span>Total em Juros:</span>
                      <strong className="text-success">{formatCurrency(finResult.rendimento)}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="result-item">
                      <span>Valor da Parcela:</span>
                      <strong className="text-primary">{formatCurrency(finResult.parcela)}</strong>
                    </div>
                    <div className="result-item">
                      <span>Total a Pagar:</span>
                      <strong>{formatCurrency(finResult.total)}</strong>
                    </div>
                    <div className="result-item">
                      <span>Total em Juros:</span>
                      <strong className="text-warning">{formatCurrency(finResult.juros)}</strong>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
