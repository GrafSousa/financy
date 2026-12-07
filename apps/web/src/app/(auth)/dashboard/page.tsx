import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Panel } from '@/components/panel';
import { BriefcaseBusiness, Plus, Wallet } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  return (
    <div className='flex-1 gap-4 grid grid-cols-app content-start md:gap-6'>
      {[1, 2, 3].map((item) => (
        <Card
          key={item}
          className='col-span-12 gap-4 h-fit p-4 md:col-span-4 md:p-6'
        >
          <div className='inline-flex items-center gap-3'>
            <Wallet
              size={20}
              className='text-tag-purple-icon'
              aria-hidden='true'
            />
            <span className='uppercase text-muted leading-4'>Saldo total</span>
          </div>

          <div className='leading-9 font-bold font-num text-text text-3xl'>
            R$ 12.847,32
          </div>
        </Card>
      ))}

      <Panel.Root className='col-span-12 md:col-span-8'>
        <Panel.Header>
          <h2 className='uppercase text-muted leading-4 text-xs'>
            Transações recentes
          </h2>

          <Link href='/'>Ver todas</Link>
        </Panel.Header>

        <table className='w-full border-collapse'>
          <thead className='sr-only'>
            <tr>
              <th scope='col'>Transação</th>
              <th scope='col'>Categoria</th>
              <th scope='col'>Valor</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-hair'>
            {[1, 2, 3, 4, 5].map((item) => (
              <tr
                key={item}
                className='flex flex-row items-center justify-between gap-4 p-4 md:p-6'
              >
                <td className='grid min-w-0 flex-1 grid-cols-icon items-center gap-4'>
                  <div className='size-10 flex items-center justify-center bg-tag-green-bg rounded-lg'>
                    <BriefcaseBusiness
                      width={16}
                      height={16}
                      className='text-tag-green-icon'
                      aria-hidden='true'
                    />
                  </div>
                  <div className='flex min-w-0 flex-col gap-0.5'>
                    <span className='leading-6 text-base text-text'>
                      Pagamento de salário
                    </span>
                    <time
                      dateTime='2025-12-01'
                      className='text-muted leading-5 text-sm'
                    >
                      01/12/25
                    </time>
                  </div>
                </td>
                <td className='hidden text-muted text-sm md:table-cell'>
                  Receita
                </td>
                <td className='font-num whitespace-nowrap'>+ R$ 4.250,00</td>
              </tr>
            ))}
          </tbody>
        </table>

        <Panel.Footer>
          <Button
            variant='ghost'
            className='w-fit text-accent leading-5 text-sm'
          >
            <Plus width={20} height={20} aria-hidden='true' />
            Nova transação
          </Button>
        </Panel.Footer>
      </Panel.Root>

      <Panel.Root className='col-span-12 h-fit md:col-span-4'>
        <Panel.Header>
          <h2 className='uppercase text-muted leading-4 text-xs'>Categorias</h2>

          <Link href='/categories'>Gerenciar</Link>
        </Panel.Header>

        <table className='w-full border-collapse'>
          <thead className='sr-only'>
            <tr>
              <th scope='col'>Categoria</th>
              <th scope='col'>Quantidade</th>
              <th scope='col'>Valor total</th>
            </tr>
          </thead>

          <tbody className='divide-y divide-hair'>
            {[1, 2, 3, 4, 5].map((item) => (
              <tr
                key={item}
                className='flex flex-row items-center justify-between gap-4 p-4 md:p-6'
              >
                <td>Receita</td>

                <td className='text-muted text-sm'>12 items</td>

                <td className='font-num whitespace-nowrap'>R$ 542,3</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel.Root>
    </div>
  );
}
