"use client";

import { useState, useEffect } from 'react';

export default function Calculator() {
  const [current, setCurrent] = useState('0');
  const [equation, setEquation] = useState('');
  const [prev, setPrev] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  const formatNumber = (num) => {
    if (num === null || num === undefined) return '';
    const n = Number(num);
    if (isNaN(n)) return 'Erro';
    // Handle very large/small numbers with exponential, otherwise format nicely
    if (Math.abs(n) >= 1e10 || (Math.abs(n) < 1e-7 && n !== 0)) return n.toExponential(4);
    
    // Check if the current string has a decimal point ending, to allow typing e.g. "5."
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
    const inputValue = parseFloat(current);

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

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      const { key } = e;
      if (/\d/.test(key)) {
        inputDigit(key);
      } else if (key === '+' || key === '-') {
        handleOperator(key);
      } else if (key === '*' || key === 'x') {
        handleOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (key === 'Escape') {
        clear();
      } else if (key === 'Backspace') {
        deleteLast();
      } else if (key === '.' || key === ',') {
        inputDecimal();
      } else if (key === '%') {
        percentage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [current, equation, prev, operator, waitingForNewValue]);

  return (
    <div className="calculator-container">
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
    </div>
  );
}
