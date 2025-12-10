import Link from 'next/link'
import styles from './Home.module.css'

export default function Home() {
  return (
    <div className={styles.hero}>
      {/* Background Elements */}
      <div className={styles.bgElements}>
        <div className={styles.bgSphere1}></div>
        <div className={styles.bgSphere2}></div>
        <div className={styles.bgSphere3}></div>
      </div>
      
      <div className={styles.content}>
        {/* Main Hero Sphere */}
        <div className={styles.heroSphereContainer}>
          <div className={styles.heroSphere}>
            <div className={styles.sphereGlow}></div>
            <div className={styles.sphereRing}></div>
            <div className={styles.sphereParticles}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className={styles.particle} style={{ animationDelay: `${i * 0.5}s` }}></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className={styles.heroContent}>
          <h1 className={styles.title}>
            Take Control of Your Time with
            <span className={styles.titleHighlight}> TimeSphere</span>
          </h1>
          
          <p className={styles.subtitle}>
            A beautifully designed time management system that helps you organize tasks, 
            track progress, and boost productivity. Simple, intuitive, and powerful.
          </p>
          
          <div className={styles.ctaSection}>
            <Link href="/auth/register" className={styles.primaryCta}>
              Start Free Trial
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className={styles.ctaIcon}>
                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <Link href="/auth/login" className={styles.secondaryCta}>
              Already have an account? Sign In
            </Link>
          </div>
          
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>10K+</span>
              <span className={styles.statLabel}>Users</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>500K+</span>
              <span className={styles.statLabel}>Tasks Completed</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.statItem}>
              <span className={styles.statNumber}>98%</span>
              <span className={styles.statLabel}>Satisfaction</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Preview */}
      <div className={styles.featuresPreview}>
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="var(--primary-main)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Smart Time Tracking</h3>
          <p>Accurately track how you spend every minute with intelligent categorization</p>
        </div>
        
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="var(--primary-main)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Task Management</h3>
          <p>Create, organize, and prioritize tasks with our intuitive interface</p>
        </div>
        
        <div className={styles.featureCard}>
          <div className={styles.featureIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
              <path d="M9 19V6L21 3V16M9 19C9 20.1046 8.10457 21 7 21C5.89543 21 5 20.1046 5 19C5 17.8954 5.89543 17 7 17C8.10457 17 9 17.8954 9 19ZM21 16C21 17.1046 20.1046 18 19 18C17.8954 18 17 17.1046 17 16C17 14.8954 17.8954 14 19 14C20.1046 14 21 14.8954 21 16ZM9 6L21 3" stroke="var(--primary-main)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h3>Progress Analytics</h3>
          <p>Visual insights into your productivity patterns and achievements</p>
        </div>
      </div>
    </div>
  )
}