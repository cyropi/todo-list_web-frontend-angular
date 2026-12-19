import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ToastrService } from 'ngx-toastr';

import { RestBackendService } from '../_services/rest-backend/rest-backend.service';
import { TodoItemComponent } from './todo-item/todo-item.component';
import { TodoItem } from '../_services/rest-backend/todo-item.type';


@Component({
              selector: 'app-todo-page',
              imports: [TodoItemComponent, ReactiveFormsModule],
              templateUrl: './todo-page.component.html',
              styleUrl: './todo-page.component.scss'
           })
export class TodoPageComponent
{
   createTodoSubmitted = false;
   todos: TodoItem[] = [];

   restService = inject(RestBackendService);
   toastrService = inject(ToastrService);
   router = inject(Router);

   todoForm = new FormGroup({
                               todo: new FormControl('', [Validators.required])
                            });


   ngOnInit()
   {
      this.fetchTodos();
   }


   fetchTodos()
   {
      this.restService.getTodos()
                      .subscribe({
                                    next: (response: any) =>
                                          {
                                             console.log(response.todos);
                                             this.todos = response.todos;
                                          },
                                    error: (err) =>
                                           {
                                              if (err.status === 401)
                                              {
                                                 this.toastrService.error("Your access token appears to be invalid... login again",
                                                                          "Token expired");
                                                 this.router.navigateByUrl("/login");
                                              }
                                              else
                                              {
                                                 this.toastrService.error(err.message, err.statusText);
                                              }
                                           }
                                 });
   }


   handleTodoSubmit()
   {
      this.createTodoSubmitted = true;

      if (this.todoForm.invalid)
      {
         this.toastrService.error("The data you provided is invalid!", "Oops! Invalid data!");
      }
      else
      {
         this.restService.createTodo({ todo: this.todoForm.value.todo as string })
                           .subscribe({
                                         next: (response: any) =>
                                               {
                                                  this.toastrService.success(`To-do item: ${response.todo.todo}`,
                                                                                       "To-do saved correctly!");

                                                  this.todos.push(response.todo);

                                                  this.createTodoSubmitted = false;
                                                  this.todoForm.reset({ todo: "" });
                                               },
                                          error: (err) =>
                                                 {
                                                    this.toastrService.error("Could not save the to-do item.",
                                                                             "Oops! Something went wrong.");
                                                 },
                                          complete: () => {}
                                    });
      }
   }

  
   handleDelete(id: number | undefined)
   {
      this.todos = this.todos.filter((x) => x.id !== id);
   }
}
