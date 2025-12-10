/*
 * Copyright 2020 Jack Henry & Associates, Inc.®
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// This example plugin is best used when following along with the "Build Your First Plugin" quickstart,
// see more details https://jackhenry.dev/open-api-docs/plugins/quickstarts/BuildYourFirstPlugin/
//
// To learn more about extending Banno's user interface and how to get started with the Plugin Framework,
// see more details at https://jackhenry.dev/open-api-docs/plugins/getting-started/

const express = require('express')
const app = express()
const fs = require('fs');
const https = require('https');

try {
    configSSL = require('../config_ssl');
  } catch (error) {
     console.error("Error loading config_ssl:", error.message);
     configSSL = null;
}


const config = require('./config')
const authRouter = require('./routes/auth')

// set the view engine to ejs
app.set('view engine', 'ejs')

app.use('/public/', express.static('./public'));

app.use('/auth', authRouter)

app.get('/', (req, res) => {
    res.redirect('/static')
})

app.get('/static', (req, res) => {
    res.render('pages/static')
})


const configSelected = config.ssl == null? configSSL : config;

var caArray=[];
for(let value of configSelected.ssl.ca)
    caArray.push(fs.readFileSync(configSelected.ssl.path + value));

const server = https.createServer({
    key: fs.readFileSync(configSelected.ssl.path + configSelected.ssl.key),
    cert: fs.readFileSync(configSelected.ssl.path + configSelected.ssl.cert),
	  passphrase: configSelected.reserved_variable1,
    ca: caArray,
    dhparam: fs.readFileSync(configSelected.ssl.path + 'dhparams.pem'),
    ciphers: [
      'ECDHE-ECDSA-AES128-GCM-SHA256',
      'ECDHE-RSA-AES128-GCM-SHA256',
      'ECDHE-ECDSA-AES256-GCM-SHA384',
      'ECDHE-RSA-AES256-GCM-SHA384',
      'DHE-RSA-AES128-GCM-SHA256',
      'DHE-RSA-AES256-GCM-SHA384'
    ].join(':'),
    honorCipherOrder: true
  }, app) 
server.listen(config.app_port, '0.0.0.0',  () => console.log(`DeepTarget Banno Plugin Server listening on ${config.app_port}`))
