import { useState } from 'react';
import { blankPlan, readPlan, samplePlan } from '../lib/plan';
import { TAX_YEAR } from '../lib/rates';
import { replacePlan, saveBackup, type Status } from '../lib/store';
import { Hero, Panel } from '../ui/parts';

export default function Data({ status }: { status: Status }) {
  const [msg, setMsg] = useState('');
  const restore = async (file?: File) => {
    if (!file) return;
    try {
      const plan = readPlan(JSON.parse(await file.text()));
      if (!plan) throw new Error();
      replacePlan(plan);
      setMsg('Backup restored. Use Undo at the top to go back.');
    } catch {
      setMsg('That file isn’t a money plan backup, so nothing was changed.');
    }
  };
  return (
    <>
      <Hero title="Your data and the rules used">
        <p>{status === 'device' ? 'Your figures are saved in this browser, on this device only.' : 'Your figures are saved to your private storage, and only you can see them.'}</p>
      </Hero>
      <main className="wrap"><div className="cols even">
        <div>
          <Panel title="Keep a backup" intro="Save a copy of everything you’ve typed in, and load it again later or on another device.">
            <div className="btns">
              <button type="button" className="btn" onClick={async () => setMsg(await saveBackup() ? 'Backup saved to your downloads.' : 'The backup wasn’t saved.')}>Save a backup</button>
              <label className="btn quiet" style={{ display: 'inline-flex', alignItems: 'center' }}>Load a backup
                <input type="file" accept=".json,application/json" className="sr" style={{ width: 1, height: 1, opacity: 0, position: 'absolute' }}
                  onChange={(e) => { void restore(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
            </div>
            <p className="saved" role="status" style={{ marginTop: 14 }}>{msg}</p>
          </Panel>
          <Panel title="Start again" intro="Both of these can be reversed with Undo, as long as you don’t close the page.">
            <div className="btns">
              <button type="button" className="btn quiet" onClick={() => { replacePlan(blankPlan()); setMsg('Everything is cleared.'); }}>Clear all figures</button>
              <button type="button" className="btn quiet" onClick={() => { replacePlan(samplePlan()); setMsg('The example is back.'); }}>Show the example</button>
            </div>
          </Panel>
        </div>
        <Panel title={`UK rules used: ${TAX_YEAR}`}>
          <p>Tax, National Insurance and allowances are for 6 April 2026 to 5 April 2027. They change most years, so this page needs updating each April.</p>
          <table>
            <thead><tr><th>Rule</th><th>Amount</th></tr></thead>
            <tbody>
              {[['Tax-free personal allowance', '£12,570'], ['Higher-rate tax starts (not Scotland)', '£50,270'], ['Full State Pension', '£241.30 a week'],
                ['ISA allowance', '£20,000'], ['Lifetime ISA allowance', '£4,000'], ['Pension allowance', '£60,000'], ['Tax-free gains when you sell', '£3,000'], ['Tax-free dividends', '£500'], ['Bank savings protected', '£120,000']]
                .map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}
            </tbody>
          </table>
          <p className="intro" style={{ marginTop: 14 }}>Not covered: tax on rental income, pension transfers, the reduced pension allowance for very high earners, Universal Credit and other means-tested benefits.</p>
        </Panel>
      </div></main>
    </>
  );
}
