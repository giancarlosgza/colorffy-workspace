import { afterEach } from 'vitest'
import { unmountAll } from './mount'
import '@colorffy/css/scss/main.scss'

afterEach(unmountAll)
