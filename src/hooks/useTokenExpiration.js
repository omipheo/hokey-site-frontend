import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const useTokenExpiration = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const expirationTime = localStorage.getItem('expirationTime');

    const checkExpiration = () => {
      const currentTime = new Date();
      if (!expirationTime || currentTime > new Date(expirationTime)) {
        localStorage.removeItem('token');
        localStorage.removeItem('expirationTime');
        navigate('/signin');
      }
    };

    checkExpiration();

    if (token && expirationTime) {
      const intervalId = setInterval(checkExpiration, 60 * 1000);

      return () => clearInterval(intervalId);
    }
  }, [navigate]);
};

export default useTokenExpiration;
