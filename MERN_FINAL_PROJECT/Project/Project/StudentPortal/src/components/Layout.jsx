import Header from './Header';

const Layout = ({ children }) => {
  console.log('Layout rendering');
  return (
    <>
      <Header />
      <main style={{ minHeight: 'calc(100vh - 80px)' }}>
        {children}
      </main>
    </>
  );
};

export default Layout;

