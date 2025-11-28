import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { SenaRoutingModule } from './sena-routing-module';

import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

@NgModule({
  declarations: [
    AppComponent,   // SOLO este
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    SenaRoutingModule,
    AppRoutingModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
