import React, { useState } from 'react';
import { FaStar, FaRegStar, FaUserCircle, FaThumbsUp } from 'react-icons/fa';
import Axios from '../utils/Custom_Axios';
import SummaryAPI from '../comman/summaryAPI';
import toast from 'react-hot-toast';

const ReviewCard = ({ review, onUpdate }) => {
  const [hasVoted, setHasVoted] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const {
    _id,
    user,
    rating,
    title,
    comment,
    images,
    createdAt,
    helpfulCount,
    isVerifiedPurchase,
    sellerResponse
  } = review;

  const date = new Date(createdAt).toLocaleDateString();

  const handleHelpful = async () => {
    if (isVoting || hasVoted) return;
    setIsVoting(true);
    try {
      const response = await Axios({
        url: SummaryAPI.markHelpful.url + _id,
        method: SummaryAPI.markHelpful.method,
        data: {
          isHelpful: true
        }
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setHasVoted(true);
        onUpdate && onUpdate(_id, response.data.data.helpfulCount);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error updating vote');
      if (error?.response?.status === 400) {
        setHasVoted(true);
      }
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className='border-b pb-4 mb-4'>
      <div className='flex items-center gap-3 mb-2'>
        {user?.avatar ? (
          <img src={user.avatar} alt={user.name} className='w-10 h-10 rounded-full object-cover' />
        ) : (
          <FaUserCircle className='w-10 h-10 text-gray-400' />
        )}
        <div>
          <p className='font-semibold text-sm'>
            {user?.name || 'Anonymous User'}
            {isVerifiedPurchase && (
              <span className='ml-2 text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full'>
                Verified Purchase
              </span>
            )}
          </p>
          <p className='text-xs text-gray-500'>{date}</p>
        </div>
      </div>

      <div className='flex items-center gap-1 mb-1 text-yellow-500'>
        {[...Array(5)].map((_, index) => (
          index < rating ? <FaStar key={index} /> : <FaRegStar key={index} />
        ))}
        <span className='ml-2 font-semibold text-black'>{title}</span>
      </div>

      <p className='text-gray-700 text-sm mb-3'>{comment}</p>

      {images && images.length > 0 && (
        <div className='flex gap-2 mb-3'>
          {images.map((img, index) => (
            <div key={index} className='w-16 h-16 border rounded cursor-pointer overflow-hidden'>
              <img src={img.url} alt={`Review photo ${index}`} className='w-full h-full object-cover' />
            </div>
          ))}
        </div>
      )}

      {sellerResponse && sellerResponse.comment && (
        <div className='bg-gray-50 p-3 rounded text-sm mt-3 mb-3 border-l-4 border-gray-400'>
          <p className='font-semibold mb-1'>Seller Response:</p>
          <p className='text-gray-700'>{sellerResponse.comment}</p>
        </div>
      )}

      <div className='flex items-center gap-2 text-sm text-gray-500'>
        <button 
          onClick={handleHelpful} 
          disabled={hasVoted || isVoting}
          className={`flex items-center gap-1 border px-2 py-1 rounded transition-colors ${
            hasVoted ? 'text-blue-600 bg-blue-50 cursor-not-allowed' : 'hover:text-blue-600 hover:bg-gray-50'
          }`}
        >
          <FaThumbsUp />
          <span>Helpful ({helpfulCount})</span>
        </button>
      </div>
    </div>
  );
};

export default ReviewCard;
