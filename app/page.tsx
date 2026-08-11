'use client';

import { useState, useEffect } from 'react';

interface Course {
  id: number;
  name: string;
  type: string;
  date: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  price: number;
  description?: string;
}

export default function BookingPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses');
      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('獲取課程失敗:', error);
      setMessage('無法載入課程，請稍後重試');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !formData.name || !formData.email) {
      setMessage('請填寫所有欄位');
      return;
    }

    setBookingLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: selectedCourse.id,
          user_name: formData.name,
          user_email: formData.email,
        }),
      });

      if (response.ok) {
        setMessage('✓ 預約成功！請檢查您的郵箱確認信息。');
        setFormData({ name: '', email: '' });
        setSelectedCourse(null);
      } else {
        const error = await response.json();
        setMessage('✗ 預約失敗：' + (error.error?.message || '請稍後重試'));
      }
    } catch (error) {
      setMessage('✗ 預約出錯，請稍後重試');
      console.error('預約失敗:', error);
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center">
        <div className="text-white text-lg">載入課程中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* 標題 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-2">課程預約</h1>
          <p className="text-gray-400 text-lg">選擇您想參加的課程並完成預約</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* 課程列表 */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-6">可用課程</h2>
            {courses.length === 0 ? (
              <div className="bg-gray-800 p-6 rounded-lg text-gray-400 text-center">
                暫無可用課程
              </div>
            ) : (
              <div className="space-y-4">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    onClick={() => setSelectedCourse(course)}
                    className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCourse?.id === course.id
                        ? 'border-blue-500 bg-blue-900 bg-opacity-30'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-white text-lg">
                          {course.name}
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          {course.type === 'cutting' ? '✂️ 切桿系列' : '🎯 AimPoint'}
                        </p>
                      </div>
                      <span className="text-blue-400 font-bold text-xl">
                        ${course.price}
                      </span>
                    </div>
                    <p className="text-gray-300 text-sm mb-3">
                      {course.description}
                    </p>
                    <div className="flex justify-between items-center text-sm text-gray-400">
                      <span>
                        📅 {course.date} {course.start_time}
                      </span>
                      <span>
                        👥 {course.max_capacity} 名額
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 預約表單 */}
          <div className="md:col-span-1">
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 sticky top-4">
              <h2 className="text-2xl font-bold text-white mb-6">預約資訊</h2>

              {selectedCourse ? (
                <form onSubmit={handleBooking} className="space-y-4">
                  <div className="bg-blue-900 bg-opacity-30 p-4 rounded border border-blue-700 mb-4">
                    <p className="text-sm text-gray-400">已選擇課程</p>
                    <p className="text-white font-bold">{selectedCourse.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      姓名 *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="輸入您的姓名"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      郵箱 *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="輸入您的郵箱"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full bg-blue-600 text-white py-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition mt-6"
                  >
                    {bookingLoading ? '預約中...' : '確認預約'}
                  </button>

                  {message && (
                    <div
                      className={`p-4 rounded text-sm ${
                        message.includes('✓')
                          ? 'bg-green-900 bg-opacity-30 text-green-400 border border-green-700'
                          : 'bg-red-900 bg-opacity-30 text-red-400 border border-red-700'
                      }`}
                    >
                      {message}
                    </div>
                  )}
                </form>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  👈 請先選擇課程
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}