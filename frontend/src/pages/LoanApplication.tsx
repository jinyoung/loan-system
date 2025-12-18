import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, User, CreditCard, CheckCircle } from 'lucide-react';
import { loanApi } from '../services/api';
import { LoanRequest } from '../types/loan';

export default function LoanApplication() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<LoanRequest>({
    customerName: '',
    customerPhone: '',
    annualIncome: 0,
    creditGrade: '',
    productName: '',
    department: '',
    loanAmount: 0,
    interestRate: 0,
    loanPeriod: 12,
    repaymentMethod: '',
    collateralType: '',
    collateralAmount: 0,
    handler: '고객',
    memo: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loanApi.apply(formData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/reception');
      }, 2000);
    } catch (error) {
      console.error('대출 신청 실패:', error);
      alert('대출 신청에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-96 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-6">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          신청이 완료되었습니다
        </h2>
        <p className="text-slate-500 dark:text-slate-400">
          접수 화면으로 이동합니다...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary-500" />
          대출 신청
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          새로운 대출을 신청합니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 고객 정보 */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-6">
            <User className="w-5 h-5 text-primary-500" />
            고객 정보
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">고객명 *</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="홍길동"
              />
            </div>
            <div>
              <label className="label">연락처 *</label>
              <input
                type="tel"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="010-1234-5678"
              />
            </div>
            <div>
              <label className="label">연소득</label>
              <input
                type="number"
                name="annualIncome"
                value={formData.annualIncome}
                onChange={handleChange}
                className="input-field"
                placeholder="50000000"
              />
            </div>
            <div>
              <label className="label">신용등급</label>
              <select
                name="creditGrade"
                value={formData.creditGrade}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">선택하세요</option>
                <option value="1등급">1등급</option>
                <option value="2등급">2등급</option>
                <option value="3등급">3등급</option>
                <option value="4등급">4등급</option>
                <option value="5등급">5등급</option>
                <option value="6등급">6등급</option>
              </select>
            </div>
          </div>
        </div>

        {/* 대출 정보 */}
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white mb-6">
            <CreditCard className="w-5 h-5 text-primary-500" />
            대출 정보
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">상품명 *</label>
              <select
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                required
                className="input-field"
              >
                <option value="">선택하세요</option>
                <option value="주택담보대출">주택담보대출</option>
                <option value="신용대출">신용대출</option>
                <option value="전세자금대출">전세자금대출</option>
                <option value="자동차대출">자동차대출</option>
                <option value="사업자대출">사업자대출</option>
              </select>
            </div>
            <div>
              <label className="label">관리부서</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">선택하세요</option>
                <option value="영업부">영업부</option>
                <option value="여신관리부">여신관리부</option>
                <option value="리스크관리부">리스크관리부</option>
              </select>
            </div>
            <div>
              <label className="label">대출금액 *</label>
              <input
                type="number"
                name="loanAmount"
                value={formData.loanAmount}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="100000000"
              />
            </div>
            <div>
              <label className="label">이자율 (%)</label>
              <input
                type="number"
                step="0.01"
                name="interestRate"
                value={formData.interestRate}
                onChange={handleChange}
                className="input-field"
                placeholder="3.5"
              />
            </div>
            <div>
              <label className="label">대출기간 (개월)</label>
              <input
                type="number"
                name="loanPeriod"
                value={formData.loanPeriod}
                onChange={handleChange}
                className="input-field"
                placeholder="12"
              />
            </div>
            <div>
              <label className="label">상환방법</label>
              <select
                name="repaymentMethod"
                value={formData.repaymentMethod}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">선택하세요</option>
                <option value="원리금균등상환">원리금균등상환</option>
                <option value="원금균등상환">원금균등상환</option>
                <option value="만기일시상환">만기일시상환</option>
              </select>
            </div>
            <div>
              <label className="label">담보유형</label>
              <select
                name="collateralType"
                value={formData.collateralType}
                onChange={handleChange}
                className="input-field"
              >
                <option value="">선택하세요</option>
                <option value="부동산">부동산</option>
                <option value="예적금">예적금</option>
                <option value="증권">증권</option>
                <option value="없음">없음</option>
              </select>
            </div>
            <div>
              <label className="label">담보가능금액</label>
              <input
                type="number"
                name="collateralAmount"
                value={formData.collateralAmount}
                onChange={handleChange}
                className="input-field"
                placeholder="0"
              />
            </div>
          </div>
        </div>

        {/* 메모 */}
        <div className="card p-6">
          <label className="label">신청 메모</label>
          <textarea
            name="memo"
            value={formData.memo}
            onChange={handleChange}
            rows={4}
            className="input-field resize-none"
            placeholder="추가 사항을 입력하세요..."
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                처리중...
              </>
            ) : (
              '대출 신청'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

