import CommonBeanDbOp from '@renderer/utils/database/commonBeanDbOp'
import { BeanFieldDef } from '@renderer/types/bean'

interface UserBeanDef {
  id: number
  age: number
  date: string
  info: string
  name: string
  password: string
  role: string
}

const UserBeanFieldDef: BeanFieldDef[] = [
  { name: 'id', key: true },
  { name: 'age', key: false },
  { name: 'date', key: false },
  { name: 'info', key: false },
  { name: 'name', key: false },
  { name: 'password', key: false },
  { name: 'role', key: false }
]
export const doUserBeanDBTest = () => {
  const dbOp = new CommonBeanDbOp<UserBeanDef>('t_user')
  dbOp.query('id = 11 or id = 5').then((results) => console.log(`query result:\r\n${JSON.stringify(results)}`))
  dbOp.query('id', 12).then((results) => console.log(`query result:\r\n${JSON.stringify(results)}`))

  dbOp.remove('id', 0).then((r) => console.log(`remove result:\r\n${JSON.stringify(r)}`))
  dbOp
    .insert(
      {
        name: 'CheneyZhang',
        age: 20,
        date: '2021-11-28',
        role: 'manager',
        id: 0,
        password: 'root123',
        info: 'i am the king'
      } as UserBeanDef,
      UserBeanFieldDef
    )
    .then((r) => console.log(`insert result :\r\n${JSON.stringify(r)}`))
}
