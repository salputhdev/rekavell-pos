"""Run only on an isolated new test DB after 001_pos.sql. Requires psycopg 3."""
import os, uuid, threading, time, concurrent.futures as futures
import psycopg
from psycopg import sql
def uid():return str(uuid.uuid4())
def conn():return psycopg.connect(autocommit=True)
def run(c,q,p=()):return c.execute(q,p)
def scalar(c,q,p=()):return run(c,q,p).fetchone()[0]
count=0
def ok(v,title):
 global count
 if not v:raise AssertionError(title)
 count+=1;print(f'{count:02}  PASS   {title}')
def fail(code,q,p,label):
 try:
  with c.transaction():run(c,q,p)
 except psycopg.Error as e:
  if e.sqlstate!=code:raise
  ok(True,label+' ['+code+']');return
 raise AssertionError(label)
a,b=uid(),uid()
def scope(c,tenant):
 run(c,"SELECT set_config('app.tenant_id',%s,true)",(tenant,))
def role(c):
 run(c,'SET LOCAL ROLE '+testrole)
 run(c,'SET LOCAL search_path=pg_catalog,pos')
testrole='qa_'+uuid.uuid4().hex[:12]
def add(table,**kw):
 if table!='tenant':kw={'tenant_id':a,**kw}
 q='INSERT INTO '+table+' ('+','.join(kw)+') VALUES ('+','.join(['%s']*len(kw))+') RETURNING id'
 return str(scalar(c,q,tuple(kw.values())))
if os.environ.get('REKAVELL_TEST_DB')!='empty':
 raise SystemExit('Requires a disposable database. Set REKAVELL_TEST_DB=empty only on a clean test cluster.')
c=conn()
if scalar(c,"SELECT count(*) FROM pos.tenant") or not scalar(c,"SELECT rolsuper FROM pg_roles WHERE rolname=current_user"):
 raise SystemExit('Requires empty database and a test administrator')
print('Rekavell POS  /  PostgreSQL',scalar(c,'SHOW server_version'))
for label,q in [('tables','pg_tables WHERE schemaname=\'pos\''),('columns',"information_schema.columns WHERE table_schema='pos'"),('indexes',"pg_indexes WHERE schemaname='pos'"),('FK',"pg_constraint WHERE connamespace='pos'::regnamespace AND contype='f'"),('CHECK',"pg_constraint WHERE connamespace='pos'::regnamespace AND contype='c'"),('EXCLUDE',"pg_constraint WHERE connamespace='pos'::regnamespace AND contype='x'")]:
 print(label,scalar(c,'SELECT count(*) FROM '+q))
ok(scalar(c,"SELECT count(*) FROM pg_class WHERE relnamespace='pos'::regnamespace AND relkind='r' AND relrowsecurity AND relforcerowsecurity")==142,'RLS dipaksa untuk seluruh tabel')
run(c,'CREATE ROLE '+testrole+' NOLOGIN NOSUPERUSER NOBYPASSRLS')
run(c,'GRANT USAGE ON SCHEMA pos TO '+testrole)
run(c,'GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA pos TO '+testrole)
with c.transaction():
 role(c)
 for i,t in enumerate([a,b]):
  scope(c,t);add('tenant',id=t,name='Test '+str(i),locale='id',timezone='Asia/Jakarta',profiles='[]',state='trial')
  o=add('outlet',tenant_id=t,code='A',name='Toko',timezone='Asia/Jakarta',cutoff='00:00')
  if i==0:out=o
  else:foreign=o
with c.transaction():
 role(c);ok(scalar(c,'SELECT count(*) FROM outlet')==0,'Koneksi tanpa konteks sesudah commit melihat nol baris')
 scope(c,b);ok(str(scalar(c,'SELECT id FROM outlet'))==foreign,'Pemakaian ulang koneksi oleh usaha B')
 run(c,"SELECT set_config('app.tenant_id','',true)")
with c.transaction() as tx:
 role(c);scope(c,b)
 raise psycopg.Rollback(tx)
with c.transaction():
 role(c);ok(scalar(c,'SELECT count(*) FROM outlet')==0,'Rollback membersihkan konteks')
 scope(c,a)
 ok(scalar(c,'SELECT count(*) FROM tenant')==1 and str(scalar(c,'SELECT id FROM outlet'))==out,'A dan B boleh memakai kode outlet yang sama')
 fail('42501',"INSERT INTO register(tenant_id,outlet_id,code) VALUES(%s,%s,'X')",(b,foreign),'RLS menolak tulis milik B')
 fail('23503',"INSERT INTO register(tenant_id,outlet_id,code) VALUES(%s,%s,'X')",(a,foreign),'FK menolak outlet asing walau tenant_id sendiri')
 reg=add('register',outlet_id=out,code='R')
 drawer=add('drawer',outlet_id=out,code='D')
 staff=add('membership',subject_id='test',display_name='QA',authz_version=1,state='active')
 dev=add('device',key_ref='ref',label='QA')
 pt=add('pair_token',register_id=reg,token_digest='test',expires_at='2027-01-01')
 bind=add('device_binding',device_id=dev,register_id=reg,drawer_id=drawer,outlet_id=out,pair_token_id=pt,paired_at='2026-12-28')
 epoch=add('device_epoch',binding_id=bind,device_id=dev,register_id=reg,drawer_id=drawer,outlet_id=out,epoch=1)
 shift=add('shift',outlet_id=out,register_id=reg,drawer_id=drawer,device_epoch_id=epoch,cashier_id=staff,business_date='2026-12-28',timezone='Asia/Jakarta',opened_at='2026-12-28',state='open')
 fail('23505',"""INSERT INTO shift(tenant_id,outlet_id,register_id,drawer_id,device_epoch_id,cashier_id,business_date,timezone,opened_at,state)
 SELECT tenant_id,outlet_id,register_id,drawer_id,device_epoch_id,cashier_id,business_date,timezone,opened_at,'review' FROM shift""",(),'Shift kedua saat laci aktif')
 pr=add('product',code='P',name='Pensil',kind='retail')
 v=add('variant',product_id=pr,sku='001',name='Biru',base_unit='pcs',tracking='none',offline_allowed=True)
 unit=add('unit_conversion',variant_id=v,unit_code='pcs',factor=1)
 fail('23514',"INSERT INTO unit_conversion(tenant_id,variant_id,unit_code,factor) VALUES(%s,%s,'kotak',0)",(a,v),'Faktor konversi nol')
 add('barcode',unit_conversion_id=unit,code='001')
 ok(scalar(c,'SELECT code FROM barcode')=='001','Nol awal barcode tetap utuh')
 ver=add('price_version',revision=1,state='live')
 add('price_rule',price_version_id=ver,unit_conversion_id=unit,tier='normal',min_qty=1,max_qty=12,starts_at='2026-01-01',amount=3500,enabled=True)
 fail('23P01',"""INSERT INTO price_rule(tenant_id,price_version_id,unit_conversion_id,tier,min_qty,starts_at,amount,enabled)
 VALUES(%s,%s,%s,'normal',11,'2026-05-01',3000,true)""",(a,ver,unit),'Rentang jumlah dan waktu harga bertumpuk')
 add('price_rule',price_version_id=ver,unit_conversion_id=unit,tier='normal',min_qty=12,starts_at='2026-05-01',amount=3000,enabled=True)
 ok(scalar(c,'SELECT count(*) FROM price_rule')==2,'Batas harga tepat pada 12 unit')
 loc=add('stock_location',outlet_id=out,code='S',kind='sale')
 bal=add('stock_balance',variant_id=v,location_id=loc,on_hand=10,reserved=0,granted=7,carrying_value=20000,posting_seq=1)
 fail('23505','''INSERT INTO stock_balance(tenant_id,variant_id,location_id,on_hand,reserved,granted,carrying_value,posting_seq)
 VALUES(%s,%s,%s,0,0,0,0,0)''',(a,v,loc),'Saldo kedua untuk SKU tanpa lot')
 fail('23514','UPDATE stock_balance SET reserved=4',(),'Reservasi melebihi saldo setelah jatah')
 run(c,'UPDATE stock_balance SET on_hand=on_hand-2,granted=granted-2,carrying_value=16000')
 ok(run(c,'SELECT on_hand,granted,on_hand-reserved-granted,version FROM stock_balance').fetchone()==(8,5,3,2),'Penjualan offline 2 unit menyisakan 3 unit bebas dan versi naik')
 run(c,'UPDATE stock_balance SET on_hand=1,granted=0,carrying_value=2000')
 op=add('operation',id=uid(),actor_ref='cashier',outlet_id=out,action='PAY',input_digest='test',status='running')
 fail('23505',"INSERT INTO operation(tenant_id,id,actor_ref,action,input_digest,status) VALUES(%s,%s,'cashier','PAY','test','running')",(a,op),'Klaim operasi ganda')
 doc=add('document',id=uid(),operation_id=op,outlet_id=out,kind='order',doc_no='ORD1',occurred_at='2026-12-28',business_date='2026-12-28',timezone='Asia/Jakarta')
 order=add('sales_order',document_id=doc,outlet_id=out,shift_id=shift,price_version_id=ver,channel='retail',state='open',subtotal=42000,discount=0,tax=0,service_fee=0,rounding=0,total=42000)
 fail('23514','UPDATE sales_order SET total=1',(),'Total order berbeda dari komponen')
 part=add('bill_part',order_id=order,part_no=1,due=42000,paid=0,state='open')
 fail('23514','UPDATE bill_part SET paid=43000',(),'Pembayaran lebih dari nilai bagian')
 merch=add('merchant_account',provider='sim',merchant_ref='M1',environment='sandbox',active=True)
 att=add('payment_attempt',bill_part_id=part,merchant_account_id=merch,operation_id=op,provider_ref='O1',amount=42000,state='succeeded')
 pay=add('payment',operation_id=op,shift_id=shift,payment_attempt_id=att,merchant_account_id=merch,transaction_id='P1',channel='qris',allocated=0,amount=42000,received_at='2026-12-28',state='unapplied',refunded=0,held_refund=0)
 fail('23514','UPDATE payment SET held_refund=40000,refunded=3000',(),'Refund tertahan dan final melampaui uang diterima')
 op2=add('operation',id=uid(),actor_ref='cashier',action='pay2',input_digest='test2',status='running')
 fail('23505',"""INSERT INTO payment(tenant_id,operation_id,merchant_account_id,transaction_id,channel,allocated,amount,received_at,state,refunded,held_refund)
 VALUES(%s,%s,%s,'P1','transfer',0,42000,now(),'unapplied',0,0)""",(a,op2,merch),'Penerimaan provider ganda dengan ID operasi baru')
 fail('23514',"""INSERT INTO payment(tenant_id,operation_id,shift_id,channel,allocated,amount,tendered,change_due,received_at,state,refunded,held_refund)
 VALUES(%s,%s,%s,'cash',0,42000,50000,7000,now(),'applied',0,0)""",(a,op2,shift),'Kembalian tunai salah')
 for event in ['paid','refund']:
  add('provider_inbox',merchant_account_id=merch,event_key=event,event_type=event,transaction_id='P1',verified_at='2026-12-28',payload_digest='sample',redacted='{}')
 ok(scalar(c,'SELECT count(*) FROM provider_inbox')==2,'Pembayaran dan refund dapat memakai transaksi penyedia yang sama')
 add('payment_allocation',payment_id=pay,bill_part_id=part,amount=42000)
 ok(run(c,'SELECT allocated,state FROM payment WHERE id=%s',(pay,)).fetchone()==(42000,'applied') and scalar(c,'SELECT paid FROM bill_part WHERE id=%s',(part,))==42000,'Trigger mengalokasikan dua sisi dalam satu transaksi')
 part2=add('bill_part',order_id=order,part_no=2,due=5000,paid=0,state='open')
 fail('23514','INSERT INTO payment_allocation(tenant_id,payment_id,bill_part_id,amount) VALUES(%s,%s,%s,1)',(a,pay,part2),'Penerimaan yang sudah habis tidak dapat dipakai lagi')
 pay2=add('payment',operation_id=op2,shift_id=shift,channel='cash',amount=10000,allocated=0,tendered=10000,change_due=0,received_at='2026-12-28',state='unapplied',refunded=0,held_refund=0)
 fail('23514','INSERT INTO payment_allocation(tenant_id,payment_id,bill_part_id,amount) VALUES(%s,%s,%s,6000)',(a,pay2,part2),'Porsi melebihi sisa tagihan ditolak')
 ok(scalar(c,'SELECT allocated FROM payment WHERE id=%s',(pay2,))==0,'Penolakan sisi tagihan mengembalikan saldo pembayaran')
 dep=add('deposit_ledger',document_id=doc,payment_id=pay2,delta=10000,operation_id=op2)
 add('deposit_allocation',deposit_ledger_id=dep,bill_part_id=part2,amount=5000,operation_id=op2)
 ok(scalar(c,'SELECT paid FROM bill_part WHERE id=%s',(part2,))==5000 and scalar(c,'SELECT allocated FROM payment WHERE id=%s',(pay2,))==10000,'Pemakaian uang muka tidak menggandakan penerimaan')
 part3=add('bill_part',order_id=order,part_no=3,due=8000,paid=0,state='open')
 fail('23514','INSERT INTO deposit_allocation(tenant_id,deposit_ledger_id,bill_part_id,amount,operation_id) VALUES(%s,%s,%s,6000,%s)',(a,dep,part3,op),'DP tersisa 5.000 tidak dapat dipakai 6.000')
 ok(scalar(c,'SELECT remaining FROM deposit_balance')==5000,'Saldo DP bertahan setelah penolakan')
 cat=add('catalog_version',revision=1,state='live')
 grant=add('offline_grant',device_epoch_id=epoch,shift_id=shift,catalog_version_id=cat,price_version_id=ver,issued_at='2026-12-28 10:00+07',expires_at='2026-12-28 12:00+07',receipt_limit=100,amount_limit=5000000,used_count=0,used_amount=0,state='active')
 fail('23514','UPDATE offline_grant SET used_amount=5000001',(),'Batas nilai transaksi offline per izin')
 add('sync_operation',device_id=dev,device_epoch_id=epoch,epoch=1,seq=1,operation_id=op,offline_grant_id=grant,occurred_at='2026-12-28 11:00+07',payload_digest='sample',state='applied')
 fail('23505',"""INSERT INTO sync_operation(tenant_id,device_id,device_epoch_id,epoch,seq,operation_id,offline_grant_id,occurred_at,payload_digest,state)
 SELECT tenant_id,device_id,device_epoch_id,epoch,seq,%s,offline_grant_id,occurred_at,'other','received' FROM sync_operation""",(op2,),'Dua operasi berbeda memakai nomor urut perangkat yang sama')
 fail('23503',"""INSERT INTO sync_operation(tenant_id,device_id,device_epoch_id,epoch,seq,operation_id,offline_grant_id,occurred_at,payload_digest,state)
 SELECT tenant_id,device_id,device_epoch_id,epoch+1,seq,%s,offline_grant_id,occurred_at,'other','received' FROM sync_operation""",(op2,),'Generasi terminal tidak sesuai izin')
 fail('23514','UPDATE payment_allocation SET amount=1',(),'Alokasi historis tidak bisa diubah')
 fail('23514','DELETE FROM payment_allocation',(),'Alokasi historis tidak bisa dihapus')
 res=add('resource',outlet_id=out,code='seat',kind='chair')
 def booking(start,end):
  return add('booking',outlet_id=out,service_id=v,starts_at=start,ends_at=end,timezone='Asia/Jakarta',state='confirmed')
 t1,t2,t3=['2026-12-28 '+x+':00+07' for x in ['10','11','12']]
 bk=booking(t1,t2);bk2=booking(t2,t3)
 add('resource_slot',outlet_id=out,booking_id=bk,resource_id=res,starts_at=t1,blocked_until=t2,state='in_service')
 fail('23P01',"""INSERT INTO resource_slot(tenant_id,outlet_id,booking_id,resource_id,starts_at,blocked_until,state)
 VALUES(%s,%s,%s,%s,'2026-12-28 10:59+07',%s,'held')""",(a,out,bk2,res,t3),'Konflik kursi satu menit')
 add('resource_slot',outlet_id=out,booking_id=bk2,resource_id=res,starts_at=t2,blocked_until=t3,state='held')
 ok(scalar(c,'SELECT count(*) FROM resource_slot')==2,'Sesi bersebelahan diizinkan')
barrier=threading.Barrier(2,timeout=10)
def fight(i):
 with conn() as db,db.transaction():
  role(db);scope(db,a)
  run(db,"SET LOCAL statement_timeout='5s'")
  barrier.wait()
  changed=run(db,"""UPDATE stock_balance SET on_hand=on_hand-1,carrying_value=carrying_value-2000
  WHERE id=%s AND on_hand-reserved-granted>=1 RETURNING id""",(bal,)).rowcount
  if changed:time.sleep(.15)
  return changed
with futures.ThreadPoolExecutor(max_workers=2) as ex:
 ok(sorted(ex.map(fight,[1,2]))==[0,1],'Dua koneksi berebut satu unit, tepat satu UPDATE berhasil')
ok(run(c,'SELECT on_hand,carrying_value FROM pos.stock_balance').fetchone()==(0,0),'Saldo dan nilai akhir sama dengan nol')
run(c,'DROP OWNED BY '+testrole)
run(c,'DROP ROLE '+testrole)
print('TOTAL PASS',count)
