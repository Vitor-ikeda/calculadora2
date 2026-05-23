import Calculator from '@/components/Calculator';

export const metadata = {
  title: 'Calculadora Avançada',
  description: 'Uma calculadora avançada com design premium usando Next.js',
};

export default function Home() {
  return (
    <main>
      <Calculator />
    </main>
  );
}
