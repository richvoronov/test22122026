import styles from './FormError.module.css'

export const FormError = ({ message }: { message: string }) => (
  <p className={styles.root} role="alert">
    {message}
  </p>
)
