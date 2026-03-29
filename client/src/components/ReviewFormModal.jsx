import React, { useState } from 'react';
import { FaTimes, FaStar } from 'react-icons/fa';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import toast from 'react-hot-toast';
import UploadImage from '../utils/UploadImage';

const ReviewFormModal = ({ productId, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    productId: productId,
    rating: 0,
    title: '',
    comment: '',
    images: [] // Array of {url, caption}
  });

  const [hoverRating, setHoverRating] = useState(0);

  const handleOnChange = (e) => {
    const { name, value } = e.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      toast.loading('Uploading image...', { id: 'upload' });
      const response = await UploadImage(file);
      const imageUrl = response.data?.data?.url || response.data?.data; // Check structure
      if (imageUrl) {
        setData((prev) => ({
          ...prev,
          images: [...prev.images, { url: imageUrl, caption: '' }]
        }));
        toast.success('Image uploaded successfully', { id: 'upload' });
      } else {
        toast.error('Failed to get image URL', { id: 'upload' });
      }
    } catch (error) {
      toast.error('Image upload failed', { id: 'upload' });
    }
  };

  const handeRemoveImage = (index) => {
    const newImages = [...data.images];
    newImages.splice(index, 1);
    setData((prev) => ({ ...prev, images: newImages }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (data.rating === 0) {
      return toast.error('Please select a rating from 1 to 5');
    }
    if (!data.title) {
      return toast.error('Please enter a review title');
    }

    try {
      setLoading(true);
      const response = await Axios({
        ...SummaryAPI.createReview,
        data: data
      });
      if (response.data.success) {
        toast.success(response.data.message);
        onClose();
        if (onSuccess) onSuccess();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4'>
      <div className='bg-white rounded-lg shadow-lg w-full max-w-lg overflow-hidden'>
        <div className='flex justify-between items-center p-4 border-b'>
          <h2 className='text-lg font-semibold'>Write a Review</h2>
          <button onClick={onClose} className='hover:text-red-500'>
            <FaTimes size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-4 grid gap-4'>
          {/* Star Rating Section */}
          <div className='grid gap-1'>
            <label className='font-medium'>Overall Rating <span className="text-red-500">*</span></label>
            <div className='flex gap-1 text-2xl text-yellow-500 cursor-pointer'>
              {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                  key={star}
                  onClick={() => setData({ ...data, rating: star })}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className={(hoverRating || data.rating) >= star ? 'text-yellow-500' : 'text-gray-300'}
                />
              ))}
            </div>
          </div>

          <div className='grid gap-1'>
            <label className='font-medium' htmlFor='title'>Title <span className="text-red-500">*</span></label>
            <input
              type='text'
              id='title'
              name='title'
              required
              minLength={5}
              maxLength={100}
              placeholder='Add a headline for your review'
              className='bg-gray-100 p-2 rounded border focus:outline-primary'
              value={data.title}
              onChange={handleOnChange}
            />
          </div>

          <div className='grid gap-1'>
            <label className='font-medium' htmlFor='comment'>Review (Optional)</label>
            <textarea
              id='comment'
              name='comment'
              placeholder='What did you like or dislike? What did you use this product for?'
              rows={4}
              maxLength={2000}
              className='bg-gray-100 p-2 rounded border focus:outline-primary resize-none'
              value={data.comment}
              onChange={handleOnChange}
            />
          </div>

          <div className='grid gap-1'>
            <label className='font-medium' htmlFor='reviewImage'>Add Photos</label>
            <div className='flex items-center gap-3'>
              <label htmlFor='reviewImage' className='bg-blue-50 text-blue-600 border border-blue-200 px-4 py-2 rounded cursor-pointer hover:bg-blue-100 transition'>
                Upload Image
              </label>
              <input type='file' id='reviewImage' className='hidden' accept='image/*' onChange={handleUploadImage} />
            </div>
            {data.images.length > 0 && (
              <div className='flex gap-2 mt-2 font-wrap'>
                {data.images.map((img, idx) => (
                  <div key={idx} className='relative w-16 h-16 border rounded bg-gray-50'>
                    <img src={img.url} className='w-full h-full object-cover rounded' alt='upload preview' />
                    <button
                      type='button'
                      onClick={() => handeRemoveImage(idx)}
                      className='absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 text-xs'
                    >
                      <FaTimes />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='mt-4 flex justify-end gap-2'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-2 rounded border hover:bg-gray-100'
            >
              Cancel
            </button>
            <button
              type='submit'
              disabled={loading}
              className={`px-4 py-2 rounded text-white bg-green-600 hover:bg-green-700 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewFormModal;
