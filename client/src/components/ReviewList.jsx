import React, { useEffect, useState } from 'react';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import ReviewCard from './ReviewCard';
import ReviewFormModal from './ReviewFormModal';
import { useSelector } from 'react-redux';

const ReviewList = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const user = useSelector(state => state?.user);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await Axios({
        url: SummaryAPI.getProductReviews.url + productId,
        method: SummaryAPI.getProductReviews.method
      });
      if (response.data.success) {
        setReviews(response.data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch reviews', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  const handleUpdateHelpfulCount = (reviewId, newCount) => {
    setReviews(prev =>
      prev.map(r => r._id === reviewId ? { ...r, helpfulCount: newCount } : r)
    );
  };

  return (
    <div className='mt-8'>
      <div className='flex items-center justify-between mb-4 pb-2 border-b'>
        <h3 className='text-xl font-semibold'>Customer Reviews</h3>
        {user?._id && (
          <button
            onClick={() => setShowForm(true)}
            className='bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow-md transition'
          >
            Write a Review
          </button>
        )}
      </div>

      {loading ? (
        <div className='py-4 text-center text-gray-500'>Loading reviews...</div>
      ) : reviews.length > 0 ? (
        <div className='grid gap-2'>
          {reviews.map(review => (
            <ReviewCard key={review._id} review={review} onUpdate={handleUpdateHelpfulCount} />
          ))}
        </div>
      ) : (
        <div className='py-8 text-center text-gray-500 bg-gray-50 rounded'>
          <p>No reviews yet.</p>
          <p className='text-sm'>Be the first to share your thoughts!</p>
        </div>
      )}

      {showForm && (
        <ReviewFormModal
          productId={productId}
          onClose={() => setShowForm(false)}
          onSuccess={fetchReviews}
        />
      )}
    </div>
  );
};

export default ReviewList;
