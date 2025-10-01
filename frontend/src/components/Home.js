import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Home.module.css';  // Import the CSS module
import interiorImage from '../assets/interior.jpeg';

function Home() {
  const navigate = useNavigate();

  return (
    <div className={styles.homePage}> {/* Apply styles from CSS module */}
      <div className={styles.homeContainer}>
        <img src={interiorImage} alt="Interior Design" className={styles.homeImage} />
        <h1 className={styles.homeTitle}>Design Your Dream Space with AI ✨</h1>
        <p className={styles.homeDescription}>
          Welcome to your personal AI-powered interior designer.<br />
          Discover endless design possibilities with intelligent suggestions.<br />
          Just upload your room and let AI guide your creativity.<br />
          Match themes, furniture, and styles like a pro.<br />
          Real-time previews. Smart recommendations.<br />
          Turn your space into a masterpiece — effortlessly!
        </p>
        <button className={styles.glowButton} onClick={() => navigate('/design')}>Start Designing Now</button>
      </div>
    </div>
  );
}

export default Home;
