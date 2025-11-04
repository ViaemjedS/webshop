import { RouterProvider } from 'react-router-dom';
import { ConfigProvider } from 'react-vant';
import { router } from './router';
import AuthProvider from './components/AuthProvider';
import './App.css';

// React Vant 主题配置
const themeVars = {
  primaryColor: '#1989fa',
  successColor: '#07c160',
  warningColor: '#ff976a',
  dangerColor: '#ee0a24',
  textColor: '#323233',
  backgroundColor: '#f7f8fa',
};

function App() {
  return (
    <ConfigProvider themeVars={themeVars}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
