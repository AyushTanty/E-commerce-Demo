import React from 'react';
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';

const StarRating = ({ rating, size = 16, interactive = false, onChange }) => {
  const stars = [];
  const floorRating = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  for (let i = 1; i <= 5; i++) {
    if (i <= floorRating) {
      stars.push(
        <FaStar
          key={i}
          style={{
            color: 'var(--accent-gold)',
            fontSize: `${size}px`,
            cursor: interactive ? 'pointer' : 'default',
            marginRight: '2px',
          }}
          onClick={() => interactive && onChange && onChange(i)}
        />
      );
    } else if (i === floorRating + 1 && hasHalf) {
      stars.push(
        <FaStarHalfAlt
          key={i}
          style={{
            color: 'var(--accent-gold)',
            fontSize: `${size}px`,
            cursor: interactive ? 'pointer' : 'default',
            marginRight: '2px',
          }}
          onClick={() => interactive && onChange && onChange(i)}
        />
      );
    } else {
      stars.push(
        <FaRegStar
          key={i}
          style={{
            color: 'rgba(255, 255, 255, 0.2)',
            fontSize: `${size}px`,
            cursor: interactive ? 'pointer' : 'default',
            marginRight: '2px',
          }}
          onClick={() => interactive && onChange && onChange(i)}
        />
      );
    }
  }

  return <div style={{ display: 'flex', alignItems: 'center' }}>{stars}</div>;
};

export default StarRating;
