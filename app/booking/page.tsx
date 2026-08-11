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
      console.log('API Response:', data);
      
      if (Array.isArray(data)) {
        setCourses(data);
      } else {
        setMessage('Failed to load courses');
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage('Error loading courses');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !formData.name || !formData.email) {
      setMessage('Please fill all fields');
      return;
    }

    setBookingLoading(true);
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
        setMessage('Booking successful!');
        setFormData({ name: '', email: '' });
        setSelectedCourse(null);
      } else {
        setMessage('Booking failed');
      }
    } catch (error) {
      setMessage('Error');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (courses.length === 0) return <div className="p-8">No courses available</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">課程預約</h1>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2">
            <h2 className="text-2xl font-bold mb-6">Available Courses</h2>
            <div className="space-y-4">
              {courses.map((course) => (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  className={`p-4 border-2 rounded cursor-pointer ${
                    selectedCourse?.id === course.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200'
                  }`}
                >
                  <h3 className="font-bold">{course.name}</h3>
                  <p className="text-sm text-gray-600">{course.date} {course.start_time}</p>
                  <p className="text-blue-600 font-bold">${course.price}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="bg-white p-6 rounded border">
              <h2 className="text-2xl font-bold mb-6">Book</h2>
              {selectedCourse ? (
                <form onSubmit={handleBooking} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border rounded"
                    required
                  />
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full bg-blue-600 text-white py-2 rounded font-bold"
                  >
                    {bookingLoading ? 'Booking...' : 'Book Now'}
                  </button>
                  {message && <p className="text-sm text-center text-green-600">{message}</p>}
                </form>
              ) : (
                <p className="text-gray-600">Select a course</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}