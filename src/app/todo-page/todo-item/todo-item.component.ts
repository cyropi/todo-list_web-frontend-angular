import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ToastrService } from 'ngx-toastr';

import { TodoItem } from '../../_services/rest-backend/todo-item.type';
import { RestBackendService } from '../../_services/rest-backend/rest-backend.service';


@Component({
              selector: 'app-todo-item',
              imports: [RouterLink],
              templateUrl: './todo-item.component.html',
              styleUrl: './todo-item.component.scss'
           })
export class TodoItemComponent
{
   readonly todoItem = input.required<TodoItem>();
   delete = output<number | undefined>();
   editLink = "";

   restService = inject(RestBackendService);
   toastrService = inject(ToastrService);


   ngOnInit()
   {
      this.editLink = "/todos/" + this.todoItem()?.id;
   }


   handleToggleDoneStatus()
   {
      const todoItem = this.todoItem();

      if (todoItem !== null)
      {
         todoItem.done = !todoItem.done;

         this.restService.updateTodo(todoItem)
                         .subscribe({
                                       next: (data) =>
                                             {
                                                console.log(data);
                                             },
                                       error: (err) =>
                                              {
                                                 this.toastrService.error("Error when updating the to-do");
                                              },
                                       complete: () =>
                                                 {
                                                    this.toastrService.success(`Status changed to "${this.todoItem()?.done ? "done" : "to-do"}"`,
                                                                               `To-do updated correctly`);
                                                 }
                                    });
      }
   }

  
   handleDelete()
   {
      const todoItem = this.todoItem();

      if (todoItem !== null)
      {
         this.restService.delete(todoItem)
                         .subscribe({
                                       next: (data) =>
                                             {
                                                console.log(data);
                                             },
                                       error: (err) =>
                                              {
                                                 this.toastrService.error("Error when deleting the to-do");
                                              },
                                       complete: () =>
                                                {
                                                   const todoItemValue = this.todoItem();
                                                   this.toastrService.success(`To-do item "${todoItemValue?.todo}" deleted`,
                                                                              `To-do deleted correctly`);
                                                   this.delete.emit(todoItemValue?.id);
                                                }
                                    });
      }
   }
}
