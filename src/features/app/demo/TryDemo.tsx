import { useNavigate } from 'react-router'
import { startDemo } from '../../../data/demo/session.ts'
export function TryDemo() {
  const navigate = useNavigate()
  return (
    <button
      className="text-link"
      type="button"
      onClick={() => {
        startDemo()
        void navigate('/app/feed')
      }}
    >
      Try the demo
    </button>
  )
}
