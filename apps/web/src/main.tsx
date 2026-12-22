import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import './index.css'
import App from './App.tsx'
import { store } from './app/store'
import { enableMocking } from './mocks/enableMocking'

// The app renders only after the mock API is ready, so the first requests are already answered.
enableMocking().then((SampleDataBadge) => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
      {SampleDataBadge && <SampleDataBadge />}
    </StrictMode>,
  )
})
